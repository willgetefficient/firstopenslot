import { NextResponse } from "next/server";
import { insertRequest, newRequestId } from "@/lib/requests";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { canonicalPayUrl, signPayToken } from "@/lib/pay-link";
import { intakeReceivedMessage, sendSms, twilioConfigured } from "@/lib/sms";
import { createCardHoldSetup, stripeConfigured } from "@/lib/stripe";
import { normalizePhone, requestSchema } from "@/lib/validation";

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

  const id = newRequestId();
  const demoMode = !stripeConfigured() || !twilioConfigured();

  let setup: { customerId: string; setupIntentId: string; clientSecret: string } | null = null;
  try {
    setup = await createCardHoldSetup({
      requestId: id,
      email: parsed.data.email,
      name: parsed.data.fullName,
    });
  } catch (error) {
    console.error("[stripe] setup intent failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json(
      { error: "Card setup is unavailable right now. Submit again in a moment, or try later." },
      { status: 502 },
    );
  }

  try {
    await insertRequest(parsed.data, {
      id,
      demoMode,
      stripeCustomerId: setup?.customerId,
      stripeSetupIntentId: setup?.setupIntentId,
    });
  } catch (error) {
    console.error("[requests] persist failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "We could not save the request. Please try again." }, { status: 500 });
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
    clientSecret: setup?.clientSecret ?? null,
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY?.trim() || null,
    payToken,
    payUrl,
  });
}
