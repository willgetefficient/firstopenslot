import { NextResponse } from "next/server";
import { activatePaidAlertCheckout } from "@/lib/alerts";
import { insertRequest, newRequestId, saveCheckoutSessionId } from "@/lib/requests";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { canonicalPayUrl, signPayToken } from "@/lib/pay-link";
import { alertCheckoutMessage, intakeReceivedMessage, sendSms, twilioConfigured } from "@/lib/sms";
import { createAlertCheckoutSession, createStripeCustomer, stripeConfigured } from "@/lib/stripe";
import { siteUrl } from "@/lib/site";
import { normalizePhone, requestSchema } from "@/lib/validation";

const CONDITIONAL_APPROVAL_MESSAGE =
  "A conditionally approved Global Entry or NEXUS application is required before interview alerts can start. Finish conditional approval in your Trusted Traveler account, then come back. We do not take payment until then.";

export async function POST(request: Request) {
  if (!rateLimit(`requests:${clientKey(request)}`, 40, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many requests. Try again later." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a JSON request." }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Check the form and try again.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  if (parsed.data.company) {
    return NextResponse.json({ ok: true, reference: "FOS-IGNORED" });
  }

  if (parsed.data.vertical === "global-entry" && parsed.data.conditionalApproved !== true) {
    return NextResponse.json({
      ok: true,
      needsConditionalApproval: true,
      message: CONDITIONAL_APPROVAL_MESSAGE,
    });
  }

  const id = newRequestId();
  const demoMode = !stripeConfigured() || !twilioConfigured();
  const alertModel = parsed.data.vertical === "global-entry";

  let customerId: string | null = null;
  try {
    customerId = await createStripeCustomer({
      requestId: id,
      email: parsed.data.email,
      name: parsed.data.fullName,
      vertical: parsed.data.vertical,
    });
  } catch (error) {
    console.error("[stripe] customer create failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json(
      {
        error: alertModel
          ? "Checkout is unavailable right now. Submit again in a moment, or try later."
          : "Card setup is unavailable right now. Submit again in a moment, or try later.",
      },
      { status: 502 },
    );
  }

  try {
    await insertRequest(parsed.data, {
      id,
      demoMode,
      stripeCustomerId: customerId,
      status: alertModel ? (stripeConfigured() ? "pending_payment" : "active") : "received",
    });
  } catch (error) {
    console.error("[requests] persist failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "We could not save the request. Please try again." }, { status: 500 });
  }

  if (alertModel) {
    if (!stripeConfigured()) {
      await activatePaidAlertCheckout({ requestId: id, paymentIntentId: null });
      let sms: "sent" | "demo" | "failed" = "demo";
      try {
        sms = (await sendSms(normalizePhone(parsed.data.phone), alertCheckoutMessage(id, null), id)).status;
      } catch {
        sms = "failed";
      }
      return NextResponse.json({
        ok: true,
        reference: id,
        requestId: id,
        demoMode: true,
        sms,
        payOnConfirmation: false,
        fee: 29,
        checkout: false,
        checkoutUrl: null,
      });
    }

    if (!customerId) {
      return NextResponse.json({ error: "Checkout is unavailable right now. Submit again in a moment." }, { status: 502 });
    }

    try {
      const origin = new URL(request.url).origin || siteUrl();
      const session = await createAlertCheckoutSession({
        customerId,
        requestId: id,
        origin: origin.includes("localhost") || origin.includes("127.0.0.1") ? origin : siteUrl(),
      });
      await saveCheckoutSessionId(id, session.sessionId);
      let sms: "sent" | "demo" | "failed" = "demo";
      try {
        sms = (
          await sendSms(normalizePhone(parsed.data.phone), alertCheckoutMessage(id, session.url), id)
        ).status;
      } catch {
        sms = "failed";
      }
      return NextResponse.json({
        ok: true,
        reference: id,
        requestId: id,
        demoMode,
        sms,
        payOnConfirmation: false,
        fee: 29,
        checkout: true,
        checkoutUrl: session.url,
      });
    } catch (error) {
      console.error("[stripe] alert checkout failed", error instanceof Error ? error.message : "unknown");
      return NextResponse.json({ error: "Could not start Checkout. Please try again." }, { status: 502 });
    }
  }

  const payToken = await signPayToken(id);
  const payUrl = payToken ? await canonicalPayUrl(id) : null;

  let sms: "sent" | "demo" | "failed" = "demo";
  try {
    sms = (await sendSms(normalizePhone(parsed.data.phone), intakeReceivedMessage(id, payUrl), id)).status;
  } catch {
    sms = "failed";
  }

  return NextResponse.json({
    ok: true,
    reference: id,
    requestId: id,
    demoMode,
    sms,
    payOnConfirmation: true,
    fee: 39,
    checkout: Boolean(customerId && payToken),
    payToken,
    payUrl,
  });
}
