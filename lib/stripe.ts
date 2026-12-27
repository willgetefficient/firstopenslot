import Stripe from "stripe";
import { BRAND, FEE_CENTS } from "@/lib/site";
import {
  statementSuffixForVertical,
  stripeVerticalMetadata,
  type VerticalId,
} from "@/lib/verticals";

export const STRIPE_SITE_METADATA = {
  site: "firstopenslot.com",
  brand: BRAND,
  vertical: "texas-dps",
} as const;

// Prefix "FIRST OPEN" (10) + "* " (2) + suffix must stay within Stripe's 22-character limit.
export const STATEMENT_DESCRIPTOR_SUFFIX = "TX DPS";

export const STATEMENT_DESCRIPTOR_SUFFIXES = {
  "texas-dps": "TX DPS",
  "global-entry": "GLOBAL ENT",
  "florida-dhsmv": "FL DHSMV",
  "new-jersey-mvc": "NJ MVC",
} as const;

function metadataFor(vertical: VerticalId = "texas-dps") {
  return stripeVerticalMetadata(vertical);
}

export function chargeIdempotencyKey(requestId: string): string {
  return `fos-charge-${requestId}`;
}

export function refundIdempotencyKey(requestId: string): string {
  return `fos-refund-${requestId}`;
}

export function stripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  return new Stripe(key);
}

function checkoutIntegrationIdentifier(): string {
  const letters = "abcdefghijklmnopqrstuvwxyz";
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  const suffix = Array.from(bytes, (byte) => letters[byte % letters.length]).join("");
  return `fos_setup_${suffix}`;
}

export async function createStripeCustomer(input: {
  requestId: string;
  email: string;
  name: string;
  vertical?: VerticalId;
}): Promise<string | null> {
  const stripe = getStripe();
  if (!stripe) return null;

  const customer = await stripe.customers.create({
    email: input.email,
    name: input.name,
    metadata: { ...metadataFor(input.vertical), requestId: input.requestId },
  });
  return customer.id;
}

export async function createSetupCheckoutSession(input: {
  customerId: string;
  requestId: string;
  token: string;
  origin: string;
  vertical?: VerticalId;
}): Promise<{ sessionId: string; url: string }> {
  const stripe = getStripe();
  if (!stripe) {
    throw new Error("Stripe is not configured.");
  }

  const origin = input.origin.replace(/\/$/, "");
  const token = encodeURIComponent(input.token);
  const metadata = {
    ...metadataFor(input.vertical),
    requestId: input.requestId,
    feeCents: String(FEE_CENTS),
  };

  // Hosted Checkout in setup mode. Omit payment_method_types so Card, Apple Pay,
  // Google Pay, and Link appear from the Stripe account settings.
  const session = await stripe.checkout.sessions.create({
    mode: "setup",
    currency: "usd",
    customer: input.customerId,
    success_url: `${origin}/pay/${input.requestId}?t=${token}&status=saved&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/pay/${input.requestId}?t=${token}&status=canceled`,
    metadata,
    setup_intent_data: {
      metadata,
    },
    integration_identifier: checkoutIntegrationIdentifier(),
  });

  if (!session.url) {
    throw new Error("Stripe did not return a Checkout Session URL.");
  }

  return { sessionId: session.id, url: session.url };
}

export async function retrieveSetupCheckoutSession(sessionId: string) {
  const stripe = getStripe();
  if (!stripe) return null;
  return stripe.checkout.sessions.retrieve(sessionId, { expand: ["setup_intent"] });
}

export async function chargeConfirmedAppointment(input: {
  customerId: string;
  paymentMethodId: string;
  requestId: string;
  vertical?: VerticalId;
}): Promise<string> {
  const stripe = getStripe();
  if (!stripe) {
    throw new Error("Stripe is not configured.");
  }

  const intent = await stripe.paymentIntents.create(
    {
      amount: FEE_CENTS,
      currency: "usd",
      customer: input.customerId,
      payment_method: input.paymentMethodId,
      off_session: true,
      confirm: true,
      description: "First Open Slot appointment confirmation fee",
      statement_descriptor_suffix: statementSuffixForVertical(input.vertical ?? "texas-dps"),
      metadata: { ...metadataFor(input.vertical), requestId: input.requestId },
    },
    { idempotencyKey: chargeIdempotencyKey(input.requestId) },
  );

  return intent.id;
}

export async function refundConfirmedAppointment(input: {
  paymentIntentId: string;
  requestId: string;
  vertical?: VerticalId;
}): Promise<{ refundId: string; status: string | null }> {
  const stripe = getStripe();
  if (!stripe) {
    throw new Error("Stripe is not configured.");
  }

  const refund = await stripe.refunds.create(
    {
      payment_intent: input.paymentIntentId,
      metadata: { ...metadataFor(input.vertical), requestId: input.requestId },
    },
    { idempotencyKey: refundIdempotencyKey(input.requestId) },
  );

  return { refundId: refund.id, status: refund.status };
}

export function stripeObjectId(
  value: string | { id: string } | null | undefined,
): string | null {
  if (!value) return null;
  return typeof value === "string" ? value : value.id;
}

export async function ensurePaymentMethodAttached(
  paymentMethodId: string,
  customerId: string,
): Promise<void> {
  const stripe = getStripe();
  if (!stripe) throw new Error("Stripe is not configured.");

  const paymentMethod = await stripe.paymentMethods.retrieve(paymentMethodId);
  const attachedTo = stripeObjectId(paymentMethod.customer);
  if (attachedTo === customerId) return;
  if (attachedTo) {
    throw new Error("Saved card belongs to a different Stripe customer.");
  }

  try {
    await stripe.paymentMethods.attach(paymentMethodId, { customer: customerId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (!/already been attached/i.test(message)) throw error;
  }
}

export async function retrieveSetupIntent(setupIntentId: string) {
  const stripe = getStripe();
  if (!stripe) return null;
  return stripe.setupIntents.retrieve(setupIntentId);
}

export async function paymentMethodFromSetupIntent(setupIntentId: string): Promise<string | null> {
  const stripe = getStripe();
  if (!stripe) return null;
  const setupIntent = await stripe.setupIntents.retrieve(setupIntentId);
  if (setupIntent.status !== "succeeded") return null;
  return stripeObjectId(setupIntent.payment_method);
}
