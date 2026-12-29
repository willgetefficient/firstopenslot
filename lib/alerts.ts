import { ALERT_WINDOW_DAYS } from "@/lib/site";
import {
  activateAlertRequest,
  isGlobalEntryRequest,
  listExpiredUnmatchedAlerts,
  markRefunded,
  type StoredRequest,
} from "@/lib/requests";
import { refundConfirmedAppointment, stripeConfigured, stripeObjectId } from "@/lib/stripe";
import { verticalFromAppointmentType } from "@/lib/verticals";

export function alertExpiryIso(from = new Date()): string {
  const expires = new Date(from.getTime() + ALERT_WINDOW_DAYS * 24 * 60 * 60 * 1000);
  return expires.toISOString();
}

export async function activatePaidAlertCheckout(input: {
  requestId: string;
  paymentIntentId: string | null;
  checkoutSessionId?: string | null;
}): Promise<boolean> {
  return activateAlertRequest({
    requestId: input.requestId,
    paymentIntentId: input.paymentIntentId,
    checkoutSessionId: input.checkoutSessionId,
    expiresAt: alertExpiryIso(),
  });
}

export async function expireUnmatchedAlerts(now = new Date()): Promise<{ refunded: string[]; skipped: string[] }> {
  const due = await listExpiredUnmatchedAlerts(now.toISOString());
  const refunded: string[] = [];
  const skipped: string[] = [];

  for (const row of due) {
    if (!isGlobalEntryRequest(row) || !row.stripe_payment_intent_id) {
      skipped.push(row.id);
      continue;
    }
    if (!stripeConfigured()) {
      await markRefunded({
        requestId: row.id,
        paymentIntentId: row.stripe_payment_intent_id,
        refundId: `demo-refund-${row.id}`,
        paymentStatus: "refunded",
      });
      refunded.push(row.id);
      continue;
    }
    try {
      const refund = await refundConfirmedAppointment({
        paymentIntentId: row.stripe_payment_intent_id,
        requestId: row.id,
        vertical: verticalFromAppointmentType(row.appointment_type).id,
      });
      await markRefunded({
        requestId: row.id,
        paymentIntentId: row.stripe_payment_intent_id,
        refundId: refund.refundId,
        paymentStatus: refund.status === "succeeded" ? "refunded" : "refund_pending",
      });
      refunded.push(row.id);
    } catch (error) {
      console.error("[alerts] 90-day refund failed", row.id, error instanceof Error ? error.message : "unknown");
      skipped.push(row.id);
    }
  }

  return { refunded, skipped };
}

export function checkoutPaymentIntentId(
  paymentIntent: string | { id: string } | null | undefined,
): string | null {
  return stripeObjectId(paymentIntent);
}

export function isPaidCheckout(paymentStatus: string | null | undefined): boolean {
  return paymentStatus !== "unpaid";
}

export type { StoredRequest };
