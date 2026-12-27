import { REQUEST_ID_PATTERN, verifyPayToken } from "@/lib/pay-link";
import {
  appointmentTypeLabel,
  getVerticalMetro,
  getVerticalOffice,
  verticalFromAppointmentType,
} from "@/lib/verticals";
import {
  getPayRequest,
  savePaymentMethod,
  saveStripeCustomerId,
  updateSetupIntentId,
  type PayRequest,
} from "@/lib/requests";
import {
  createSetupCheckoutSession,
  createStripeCustomer,
  retrieveSetupCheckoutSession,
  retrieveSetupIntent,
  stripeConfigured,
  stripeObjectId,
} from "@/lib/stripe";
import type Stripe from "stripe";

export type PaySession =
  | { ok: false; status: number; error: string }
  | {
      ok: true;
      saved: true;
      requestId: string;
      firstName: string;
      serviceLabel: string;
      place: string;
      cardStatus: string;
    }
  | {
      ok: true;
      saved: false;
      requestId: string;
      firstName: string;
      serviceLabel: string;
      place: string;
      cardStatus: string;
      checkout: boolean;
    };

function officeSlugs(value: PayRequest["office_slugs"]): string[] {
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value) as unknown;
    if (Array.isArray(parsed)) return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    // D1 stores the office list as JSON text.
  }
  return value ? [value] : [];
}

function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || "there";
}

function placeLabel(row: PayRequest): string {
  const vertical = verticalFromAppointmentType(row.appointment_type);
  const offices = officeSlugs(row.office_slugs)
    .map((slug) => getVerticalOffice(vertical.id, slug)?.shortName || "")
    .filter(Boolean);
  if (offices.length > 0) return offices.join(", ");
  return getVerticalMetro(vertical.id, row.metro_slug)?.name || vertical.name;
}

function alreadySettled(row: PayRequest): boolean {
  return (
    row.card_status === "saved" ||
    Boolean(row.stripe_payment_method_id) ||
    row.status === "confirmed" ||
    row.payment_status === "refunded"
  );
}

function summaryFor(requestId: string, row: PayRequest) {
  return {
    requestId,
    firstName: firstName(row.full_name),
    serviceLabel: appointmentTypeLabel(row.appointment_type),
    place: placeLabel(row),
    cardStatus: row.card_status || "pending",
  };
}

async function loadVerifiedPayRequest(
  requestId: string,
  token: string,
): Promise<{ ok: false; status: number; error: string } | { ok: true; row: PayRequest }> {
  if (!REQUEST_ID_PATTERN.test(requestId) || !(await verifyPayToken(requestId, token))) {
    return { ok: false, status: 404, error: "This payment link is invalid." };
  }
  const row = await getPayRequest(requestId);
  if (!row) return { ok: false, status: 404, error: "This payment link is invalid." };
  return { ok: true, row };
}

async function persistSetupIntent(
  requestId: string,
  setupIntent: Stripe.SetupIntent | string | null,
): Promise<boolean> {
  const setupIntentId = stripeObjectId(setupIntent);
  if (!setupIntentId) return false;

  const resolved =
    typeof setupIntent === "object" && setupIntent
      ? setupIntent
      : await retrieveSetupIntent(setupIntentId);
  if (!resolved || resolved.status !== "succeeded") return false;
  if (resolved.metadata?.requestId && resolved.metadata.requestId !== requestId) return false;

  const paymentMethodId = stripeObjectId(resolved.payment_method);
  if (!paymentMethodId) return false;

  await updateSetupIntentId(requestId, resolved.id);
  return savePaymentMethod(requestId, resolved.id, paymentMethodId);
}

export async function loadPaySession(requestId: string, token: string): Promise<PaySession> {
  const loaded = await loadVerifiedPayRequest(requestId, token);
  if (!loaded.ok) return loaded;

  const summary = summaryFor(requestId, loaded.row);
  if (alreadySettled(loaded.row)) {
    return { ok: true, saved: true, ...summary, cardStatus: "saved" };
  }

  return {
    ok: true,
    saved: false,
    ...summary,
    checkout: stripeConfigured(),
  };
}

export async function startSetupCheckout(
  requestId: string,
  token: string,
  origin: string,
): Promise<
  | { ok: false; status: number; error: string }
  | { ok: true; saved: true; requestId: string }
  | { ok: true; saved: false; demo: true; requestId: string }
  | { ok: true; saved: false; demo: false; requestId: string; url: string }
> {
  const loaded = await loadVerifiedPayRequest(requestId, token);
  if (!loaded.ok) return loaded;
  if (alreadySettled(loaded.row)) {
    return { ok: true, saved: true, requestId };
  }
  if (!stripeConfigured()) {
    return { ok: true, saved: false, demo: true, requestId };
  }

  let customerId = loaded.row.stripe_customer_id;
  if (!customerId) {
    customerId = await createStripeCustomer({
      requestId,
      email: loaded.row.email,
      name: loaded.row.full_name,
      vertical: verticalFromAppointmentType(loaded.row.appointment_type).id,
    });
    if (!customerId) {
      return { ok: false, status: 503, error: "Card setup is not available right now." };
    }
    await saveStripeCustomerId(requestId, customerId);
  }

  try {
    const session = await createSetupCheckoutSession({
      customerId,
      requestId,
      token,
      origin,
      vertical: verticalFromAppointmentType(loaded.row.appointment_type).id,
    });
    return { ok: true, saved: false, demo: false, requestId, url: session.url };
  } catch (error) {
    console.error("[stripe] checkout session failed", error instanceof Error ? error.message : "unknown");
    return { ok: false, status: 502, error: "Could not start card setup." };
  }
}

export async function completeSetupCheckout(
  requestId: string,
  token: string,
  sessionId: string,
): Promise<{ ok: false; status: number; error: string } | { ok: true; requestId: string }> {
  const loaded = await loadVerifiedPayRequest(requestId, token);
  if (!loaded.ok) return loaded;
  if (alreadySettled(loaded.row) && loaded.row.stripe_payment_method_id) {
    return { ok: true, requestId };
  }
  if (!sessionId.startsWith("cs_")) {
    return { ok: false, status: 400, error: "Missing Checkout Session." };
  }
  if (!stripeConfigured()) {
    return { ok: false, status: 503, error: "Card setup is not available right now." };
  }

  const session = await retrieveSetupCheckoutSession(sessionId);
  if (!session || session.mode !== "setup") {
    return { ok: false, status: 409, error: "The payment method was not saved." };
  }
  if (session.metadata?.requestId && session.metadata.requestId !== requestId) {
    return { ok: false, status: 404, error: "This payment link is invalid." };
  }
  if (session.status !== "complete") {
    return { ok: false, status: 409, error: "The payment method was not saved." };
  }

  const saved = await persistSetupIntent(requestId, session.setup_intent);
  if (!saved) {
    return { ok: false, status: 409, error: "The payment method was not saved." };
  }
  return { ok: true, requestId };
}

export async function savePaymentMethodFromCheckoutSession(
  session: Stripe.Checkout.Session,
): Promise<boolean> {
  if (session.mode !== "setup") return false;
  const requestId = session.metadata?.requestId?.trim() ?? "";
  if (!/^FOS-[A-F0-9]{8}$/.test(requestId)) return false;
  return persistSetupIntent(requestId, session.setup_intent);
}
