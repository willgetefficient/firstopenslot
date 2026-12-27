import { NextResponse } from "next/server";
import { markPaymentSucceeded, savePaymentMethod } from "@/lib/requests";
import { getStripe, stripeObjectId } from "@/lib/stripe";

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
    if (event.type === "setup_intent.succeeded") {
      const setupIntent = event.data.object;
      if (setupIntent.metadata?.site && setupIntent.metadata.site !== "firstopenslot.com") {
        return NextResponse.json({ received: true, ignored: true });
      }
      const paymentMethodId = stripeObjectId(setupIntent.payment_method);
      const requestId = setupIntent.metadata?.requestId?.trim() ?? "";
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
      if (paymentIntent.metadata?.site && paymentIntent.metadata.site !== "firstopenslot.com") {
        return NextResponse.json({ received: true, ignored: true });
      }
      const requestId = paymentIntent.metadata?.requestId?.trim() ?? "";
      const saved = await markPaymentSucceeded(requestId, paymentIntent.id);
      if (!saved && /^FOS-[A-F0-9]{8}$/.test(requestId)) {
        return NextResponse.json({ error: "Booking request was not found." }, { status: 500 });
      }
    }
  } catch (error) {
    console.error("[stripe] webhook persist failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "Could not record the Stripe event." }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
