import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { activatePaidAlertCheckout, checkoutPaymentIntentId, isPaidCheckout } from "@/lib/alerts";
import {
  getRequest,
  getRequestByPaymentIntent,
  isGlobalEntryRequest,
  markPaymentSucceeded,
  markRefunded,
  savePaymentMethod,
} from "@/lib/requests";
import { getStripe, retrieveCheckoutSession, retrieveSetupCheckoutSession, stripeObjectId } from "@/lib/stripe";
import { savePaymentMethodFromCheckoutSession } from "@/lib/pay-session";

function metadataRequestId(metadata: Stripe.Metadata | null | undefined): string {
  return metadata?.requestId?.trim() ?? "";
}

function ignoreForeignSite(metadata: Stripe.Metadata | null | undefined): boolean {
  return Boolean(metadata?.site && metadata.site !== "firstopenslot.com");
}

async function bookingExists(requestId: string, paymentIntentId: string | null): Promise<boolean> {
  if (requestId && (await getRequest(requestId))) return true;
  if (paymentIntentId && (await getRequestByPaymentIntent(paymentIntentId))) return true;
  return false;
}

async function persistRefund(input: {
  requestId: string;
  paymentIntentId: string | null;
  refundId: string;
  refundStatus: string | null;
  fullyRefunded?: boolean;
}): Promise<boolean> {
  const succeeded = input.refundStatus === "succeeded" || input.fullyRefunded === true;
  const failed = input.refundStatus === "failed" || input.refundStatus === "canceled";
  const paymentStatus = failed
    ? "paid"
    : succeeded
      ? "refunded"
      : input.fullyRefunded === false
        ? "partially_refunded"
        : "refund_pending";
  return markRefunded({
    requestId: input.requestId,
    paymentIntentId: input.paymentIntentId,
    refundId: input.refundId,
    paymentStatus,
  });
}

export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!stripe || !secret) {
    return NextResponse.json({ error: "Stripe webhooks are not configured." }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature." }, { status: 400 });
  }

  const payload = await request.text();
  let event;
  try {
    event = await stripe.webhooks.constructEventAsync(payload, signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      const session = event.data.object;
      if (ignoreForeignSite(session.metadata)) {
        return NextResponse.json({ received: true, ignored: true });
      }
      if (session.mode === "setup" && event.type === "checkout.session.completed") {
        const expanded =
          typeof session.setup_intent === "object" && session.setup_intent
            ? session
            : ((await retrieveSetupCheckoutSession(session.id)) ?? session);
        const saved = await savePaymentMethodFromCheckoutSession(expanded);
        const requestId = metadataRequestId(session.metadata);
        if (!saved && /^FOS-[A-F0-9]{8}$/.test(requestId)) {
          return NextResponse.json({ error: "Could not record the saved payment method." }, { status: 500 });
        }
      }
      if (session.mode === "payment") {
        const expanded =
          typeof session.payment_intent === "object" && session.payment_intent
            ? session
            : ((await retrieveCheckoutSession(session.id)) ?? session);
        if (isPaidCheckout(expanded.payment_status)) {
          const requestId = metadataRequestId(expanded.metadata);
          const activated = await activatePaidAlertCheckout({
            requestId,
            paymentIntentId: checkoutPaymentIntentId(expanded.payment_intent),
            checkoutSessionId: expanded.id,
          });
          if (!activated && /^FOS-[A-F0-9]{8}$/.test(requestId)) {
            return NextResponse.json({ error: "Could not activate the alert request." }, { status: 500 });
          }
        }
      }
    }

    if (event.type === "checkout.session.async_payment_failed") {
      const session = event.data.object;
      if (ignoreForeignSite(session.metadata)) {
        return NextResponse.json({ received: true, ignored: true });
      }
    }

    if (event.type === "setup_intent.succeeded") {
      const setupIntent = event.data.object;
      if (ignoreForeignSite(setupIntent.metadata)) {
        return NextResponse.json({ received: true, ignored: true });
      }
      const paymentMethodId = stripeObjectId(setupIntent.payment_method);
      const requestId = metadataRequestId(setupIntent.metadata);
      if (!paymentMethodId) {
        return NextResponse.json({ error: "SetupIntent is missing a payment method." }, { status: 400 });
      }
      const saved = await savePaymentMethod(requestId, setupIntent.id, paymentMethodId);
      if (!saved && /^FOS-[A-F0-9]{8}$/.test(requestId)) {
        return NextResponse.json({ error: "Booking request was not found." }, { status: 500 });
      }
    }

    if (event.type === "payment_intent.succeeded") {
      const paymentIntent = event.data.object;
      if (ignoreForeignSite(paymentIntent.metadata)) {
        return NextResponse.json({ received: true, ignored: true });
      }
      const requestId = metadataRequestId(paymentIntent.metadata);
      const existing = requestId ? await getRequest(requestId) : await getRequestByPaymentIntent(paymentIntent.id);
      if (isGlobalEntryRequest(existing) || paymentIntent.metadata?.vertical === "global-entry") {
        const activated = await activatePaidAlertCheckout({
          requestId: requestId || existing?.id || "",
          paymentIntentId: paymentIntent.id,
        });
        if (!activated && /^FOS-[A-F0-9]{8}$/.test(requestId)) {
          return NextResponse.json({ error: "Booking request was not found." }, { status: 500 });
        }
      } else {
        const saved = await markPaymentSucceeded(requestId, paymentIntent.id);
        if (!saved && /^FOS-[A-F0-9]{8}$/.test(requestId)) {
          return NextResponse.json({ error: "Booking request was not found." }, { status: 500 });
        }
      }
    }

    if (event.type === "charge.refunded") {
      const charge = event.data.object;
      if (ignoreForeignSite(charge.metadata)) {
        return NextResponse.json({ received: true, ignored: true });
      }
      const paymentIntentId = stripeObjectId(charge.payment_intent);
      const requestId = metadataRequestId(charge.metadata);
      const refundId =
        charge.refunds?.data?.[0]?.id ||
        (paymentIntentId ? `refund-${paymentIntentId}` : `refund-${charge.id}`);
      if (!(await bookingExists(requestId, paymentIntentId))) {
        if (/^FOS-[A-F0-9]{8}$/.test(requestId)) {
          return NextResponse.json({ error: "Booking request was not found." }, { status: 500 });
        }
        return NextResponse.json({ received: true, ignored: true });
      }
      const saved = await persistRefund({
        requestId,
        paymentIntentId,
        refundId,
        refundStatus: charge.refunded ? "succeeded" : "pending",
        fullyRefunded: charge.refunded,
      });
      if (!saved) {
        return NextResponse.json({ error: "Booking request was not found." }, { status: 500 });
      }
    }

    if (
      event.type === "refund.created" ||
      event.type === "refund.updated" ||
      event.type === "refund.failed" ||
      event.type === "charge.refund.updated"
    ) {
      const refund = event.data.object as Stripe.Refund;
      if (ignoreForeignSite(refund.metadata)) {
        return NextResponse.json({ received: true, ignored: true });
      }
      const paymentIntentId = stripeObjectId(refund.payment_intent);
      const requestId = metadataRequestId(refund.metadata);
      if (!(await bookingExists(requestId, paymentIntentId))) {
        if (/^FOS-[A-F0-9]{8}$/.test(requestId)) {
          return NextResponse.json({ error: "Booking request was not found." }, { status: 500 });
        }
        return NextResponse.json({ received: true, ignored: true });
      }
      const saved = await persistRefund({
        requestId,
        paymentIntentId,
        refundId: refund.id,
        refundStatus: event.type === "refund.failed" ? "failed" : refund.status,
      });
      if (!saved) {
        return NextResponse.json({ error: "Booking request was not found." }, { status: 500 });
      }
    }
  } catch (error) {
    console.error("[stripe] webhook persist failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "Could not record the Stripe event." }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
