import { NextResponse } from "next/server";
import { opsAuthorized, opsConfigured } from "@/lib/ops-auth";
import { REQUEST_ID_PATTERN } from "@/lib/pay-link";
import { getRequest, markRefunded } from "@/lib/requests";
import { refundConfirmedAppointment, stripeConfigured } from "@/lib/stripe";
import { verticalFromAppointmentType } from "@/lib/verticals";

export async function POST(request: Request) {
  if (!opsConfigured()) {
    return NextResponse.json(
      { error: "Ops refunds are not configured in this environment." },
      { status: 503 },
    );
  }
  if (!opsAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { requestId?: string } | null;
  const requestId = body?.requestId?.trim() ?? "";
  if (!REQUEST_ID_PATTERN.test(requestId)) {
    return NextResponse.json({ error: "Unknown request." }, { status: 400 });
  }

  const existing = await getRequest(requestId);
  if (!existing) return NextResponse.json({ error: "Unknown request." }, { status: 404 });

  if (existing.payment_status === "refunded") {
    return NextResponse.json({
      ok: true,
      alreadyRefunded: true,
      requestId,
      refundId: existing.stripe_refund_id,
    });
  }

  if (existing.payment_status !== "paid" && existing.payment_status !== "refund_pending") {
    return NextResponse.json(
      { error: "Only a charged booking can be refunded." },
      { status: 409 },
    );
  }
  if (!existing.stripe_payment_intent_id) {
    return NextResponse.json(
      { error: "This booking has no Stripe payment to refund." },
      { status: 409 },
    );
  }
  if (!stripeConfigured()) {
    return NextResponse.json({ error: "Stripe is not configured." }, { status: 503 });
  }

  try {
    const refund = await refundConfirmedAppointment({
      paymentIntentId: existing.stripe_payment_intent_id,
      requestId,
      vertical: verticalFromAppointmentType(existing.appointment_type).id,
    });
    const paymentStatus = refund.status === "succeeded" ? "refunded" : "refund_pending";
    const saved = await markRefunded({
      requestId,
      paymentIntentId: existing.stripe_payment_intent_id,
      refundId: refund.refundId,
      paymentStatus,
    });
    if (!saved) {
      return NextResponse.json({ error: "Could not record the refund." }, { status: 500 });
    }
    return NextResponse.json({
      ok: true,
      requestId,
      refundId: refund.refundId,
      status: refund.status,
      paymentStatus,
    });
  } catch (error) {
    console.error("[stripe] refund failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "Could not refund the charge." }, { status: 502 });
  }
}
