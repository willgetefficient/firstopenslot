import { NextResponse } from "next/server";
import { getRequest, getRequestPhone, markConfirmed, savePaymentMethod } from "@/lib/requests";
import {
  chargeConfirmedAppointment,
  ensurePaymentMethodAttached,
  getStripe,
  paymentMethodFromSetupIntent,
  stripeConfigured,
} from "@/lib/stripe";
import { appointmentConfirmedMessage, sendSms } from "@/lib/sms";
import { opsAuthorized, opsConfigured } from "@/lib/ops-auth";
import { verticalFromAppointmentType } from "@/lib/verticals";

export async function POST(request: Request) {
  if (!opsConfigured()) {
    return NextResponse.json(
      { error: "Ops confirmation is not configured in this environment." },
      { status: 503 },
    );
  }
  if (!opsAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as
    | { requestId?: string; paymentMethodId?: string }
    | null;
  const requestId = body?.requestId?.trim() ?? "";
  if (!/^FOS-[A-F0-9]{8}$/.test(requestId)) {
    return NextResponse.json({ error: "Unknown request." }, { status: 400 });
  }

  const existing = await getRequest(requestId);
  if (!existing) return NextResponse.json({ error: "Unknown request." }, { status: 404 });
  if (verticalFromAppointmentType(existing.appointment_type).id === "global-entry") {
    return NextResponse.json(
      { error: "Global Entry and NEXUS customers book the interview themselves. Do not charge the $39 confirmation fee." },
      { status: 409 },
    );
  }
  if (existing.status === "confirmed") {
    return NextResponse.json({ ok: true, alreadyConfirmed: true });
  }

  let paymentIntentId: string | null = null;
  if (stripeConfigured()) {
    if (!existing.stripe_customer_id) {
      return NextResponse.json(
        { error: "A saved card is required before charging the confirmation fee." },
        { status: 409 },
      );
    }

    let paymentMethodId = body?.paymentMethodId?.trim() || existing.stripe_payment_method_id || "";
    if (!paymentMethodId && existing.stripe_setup_intent_id) {
      paymentMethodId = (await paymentMethodFromSetupIntent(existing.stripe_setup_intent_id)) ?? "";
      if (paymentMethodId) {
        await savePaymentMethod(requestId, existing.stripe_setup_intent_id, paymentMethodId);
      }
    }
    if (!paymentMethodId) {
      return NextResponse.json(
        { error: "A saved card is required before charging the confirmation fee." },
        { status: 409 },
      );
    }

    const stripe = getStripe();
    if (!stripe) {
      return NextResponse.json({ error: "Stripe is not configured." }, { status: 503 });
    }
    await ensurePaymentMethodAttached(paymentMethodId, existing.stripe_customer_id);
    paymentIntentId = await chargeConfirmedAppointment({
      customerId: existing.stripe_customer_id,
      paymentMethodId,
      requestId,
      vertical: verticalFromAppointmentType(existing.appointment_type).id,
    });
  }

  await markConfirmed(requestId, paymentIntentId);

  const phone = await getRequestPhone(requestId);
  if (phone) {
    await sendSms(
      phone,
      appointmentConfirmedMessage(
        Boolean(paymentIntentId),
        verticalFromAppointmentType(existing.appointment_type).appointmentNoun,
      ),
      requestId,
    ).catch(() => undefined);
  }

  return NextResponse.json({ ok: true, requestId, charged: Boolean(paymentIntentId) });
}
