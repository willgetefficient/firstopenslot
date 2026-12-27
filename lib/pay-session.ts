import { getMetro, getOffice } from "@/lib/locations";
import { REQUEST_ID_PATTERN, verifyPayToken } from "@/lib/pay-link";
import { getPayRequest, savePaymentMethod, updateSetupIntentId, type PayRequest } from "@/lib/requests";
import {
  createSetupIntentForCustomer,
  getStripe,
  retrieveSetupIntent,
  stripeObjectId,
} from "@/lib/stripe";

const SERVICE_LABELS: Record<string, string> = {
  "road-test": "Road test",
  "first-time-license": "First-time driver license",
  "teen-permit": "Teen permit",
  "out-of-state-transfer": "Out-of-state transfer",
};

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
      clientSecret?: string;
      publishableKey?: string;
      setupIntentId?: string;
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
  const offices = officeSlugs(row.office_slugs)
    .map((slug) => getOffice(slug)?.shortName || (slug === "el-paso-any" ? "Any El Paso DPS office" : ""))
    .filter(Boolean);
  if (offices.length > 0) return offices.join(", ");
  return getMetro(row.metro_slug)?.name || "Texas DPS";
}

export async function loadPaySession(requestId: string, token: string): Promise<PaySession> {
  if (!REQUEST_ID_PATTERN.test(requestId) || !(await verifyPayToken(requestId, token))) {
    return { ok: false, status: 404, error: "This payment link is invalid." };
  }

  const row = await getPayRequest(requestId);
  if (!row) return { ok: false, status: 404, error: "This payment link is invalid." };

  const summary = {
    requestId,
    firstName: firstName(row.full_name),
    serviceLabel: SERVICE_LABELS[row.appointment_type] || "Texas DPS appointment",
    place: placeLabel(row),
    cardStatus: row.card_status || "pending",
  };

  if (row.card_status === "saved" || row.stripe_payment_method_id) {
    return { ok: true, saved: true, ...summary, cardStatus: "saved" };
  }

  const publishableKey = process.env.STRIPE_PUBLISHABLE_KEY?.trim() || "";
  const stripe = getStripe();
  if (!stripe || !publishableKey) {
    return { ok: true, saved: false, ...summary };
  }

  if (row.stripe_setup_intent_id) {
    const existing = await retrieveSetupIntent(row.stripe_setup_intent_id);
    if (existing?.status === "succeeded") {
      const paymentMethodId = stripeObjectId(existing.payment_method);
      if (paymentMethodId) {
        await savePaymentMethod(requestId, existing.id, paymentMethodId);
      }
      return { ok: true, saved: true, ...summary };
    }
    if (existing?.client_secret && existing.status !== "canceled") {
      return {
        ok: true,
        saved: false,
        ...summary,
        clientSecret: existing.client_secret,
        publishableKey,
        setupIntentId: existing.id,
      };
    }
  }

  if (!row.stripe_customer_id) {
    return { ok: false, status: 409, error: "Card setup is not ready for this request." };
  }

  const created = await createSetupIntentForCustomer({
    customerId: row.stripe_customer_id,
    requestId,
  });
  await updateSetupIntentId(requestId, created.setupIntentId);
  return {
    ok: true,
    saved: false,
    ...summary,
    clientSecret: created.clientSecret,
    publishableKey,
    setupIntentId: created.setupIntentId,
  };
}
