import Stripe from "stripe";
import { BRAND, FEE_CENTS } from "@/lib/site";

const STRIPE_SITE_METADATA = {
  site: "firstopenslot.com",
  brand: BRAND,
  vertical: "texas-dps",
} as const;

// Prefix "FIRST OPEN" (10) + "* " (2) + suffix must stay within Stripe's 22-character limit.
export const STATEMENT_DESCRIPTOR_SUFFIX = "TX DPS";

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

export async function createCardHoldSetup(input: {
  requestId: string;
  email: string;
  name: string;
}): Promise<{ customerId: string; setupIntentId: string; clientSecret: string } | null> {
  const stripe = getStripe();
  if (!stripe) return null;

  const customer = await stripe.customers.create({
    email: input.email,
    name: input.name,
    metadata: { ...STRIPE_SITE_METADATA, requestId: input.requestId },
  });

  // Save the card now. Charge the $39 fee only after the appointment is confirmed.
  const setupIntent = await stripe.setupIntents.create({
    customer: customer.id,
    usage: "off_session",
    metadata: { ...STRIPE_SITE_METADATA, requestId: input.requestId, feeCents: String(FEE_CENTS) },
  });

  if (!setupIntent.client_secret) {
    throw new Error("Stripe did not return a SetupIntent client secret.");
  }

  return {
    customerId: customer.id,
    setupIntentId: setupIntent.id,
    clientSecret: setupIntent.client_secret,
  };
}

export async function chargeConfirmedAppointment(input: {
  customerId: string;
  paymentMethodId: string;
  requestId: string;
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
      statement_descriptor_suffix: STATEMENT_DESCRIPTOR_SUFFIX,
      metadata: { ...STRIPE_SITE_METADATA, requestId: input.requestId },
    },
    { idempotencyKey: chargeIdempotencyKey(input.requestId) },
  );

  return intent.id;
}

export async function refundConfirmedAppointment(input: {
  paymentIntentId: string;
  requestId: string;
}): Promise<{ refundId: string; status: string | null }> {
  const stripe = getStripe();
  if (!stripe) {
    throw new Error("Stripe is not configured.");
  }

  const refund = await stripe.refunds.create(
    {
      payment_intent: input.paymentIntentId,
      metadata: { ...STRIPE_SITE_METADATA, requestId: input.requestId },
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

export async function createSetupIntentForCustomer(input: {
  customerId: string;
  requestId: string;
}): Promise<{ setupIntentId: string; clientSecret: string }> {
  const stripe = getStripe();
  if (!stripe) throw new Error("Stripe is not configured.");
  const setupIntent = await stripe.setupIntents.create({
    customer: input.customerId,
    usage: "off_session",
    metadata: { ...STRIPE_SITE_METADATA, requestId: input.requestId, feeCents: String(FEE_CENTS) },
  });
  if (!setupIntent.client_secret) {
    throw new Error("Stripe did not return a SetupIntent client secret.");
  }
  return { setupIntentId: setupIntent.id, clientSecret: setupIntent.client_secret };
}

export async function paymentMethodFromSetupIntent(setupIntentId: string): Promise<string | null> {
  const stripe = getStripe();
  if (!stripe) return null;
  const setupIntent = await stripe.setupIntents.retrieve(setupIntentId);
  if (setupIntent.status !== "succeeded") return null;
  return stripeObjectId(setupIntent.payment_method);
}
