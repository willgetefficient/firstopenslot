import { durableStoreAvailable, isCloudflareWorker, sql } from "@/lib/db";
import { normalizePhone, type BookingRequestInput } from "@/lib/validation";

export type StoredRequest = {
  id: string;
  status: string;
  appointment_type: string;
  stripe_customer_id: string | null;
  stripe_setup_intent_id: string | null;
  stripe_payment_method_id: string | null;
  stripe_payment_intent_id: string | null;
  stripe_refund_id: string | null;
  refunded_at: string | null;
  payment_status: string;
  card_status: string | null;
};

type MemoryRequest = StoredRequest & {
  phone: string;
  email: string;
  full_name: string;
  appointment_type: string;
  metro_slug: string;
  office_slugs: string[];
  verification_code: string | null;
  created_at: string;
};

export type PayRequest = StoredRequest & {
  full_name: string;
  email: string;
  appointment_type: string;
  metro_slug: string;
  office_slugs: string[] | string;
};

const REQUEST_COLUMNS =
  "id, status, appointment_type, stripe_customer_id, stripe_setup_intent_id, stripe_payment_method_id, stripe_payment_intent_id, stripe_refund_id, refunded_at, payment_status, card_status";

const memory = globalThis as unknown as { fosDemoRequests?: Map<string, MemoryRequest> };

function demoStore(): Map<string, MemoryRequest> {
  memory.fosDemoRequests ??= new Map();
  return memory.fosDemoRequests;
}

export function newRequestId(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `FOS-${hex.toUpperCase()}`;
}

export async function insertRequest(
  input: BookingRequestInput,
  extras: {
    id: string;
    demoMode: boolean;
    stripeCustomerId?: string | null;
    stripeSetupIntentId?: string | null;
  },
): Promise<void> {
  const phone = normalizePhone(input.phone);
  const row: MemoryRequest = {
    id: extras.id,
    status: "received",
    appointment_type: input.appointmentType,
    stripe_customer_id: extras.stripeCustomerId ?? null,
    stripe_setup_intent_id: extras.stripeSetupIntentId ?? null,
    stripe_payment_method_id: null,
    stripe_payment_intent_id: null,
    stripe_refund_id: null,
    refunded_at: null,
    payment_status: "unpaid",
    card_status: "pending",
    phone,
    email: input.email.toLowerCase(),
    full_name: input.fullName,
    metro_slug: input.metroSlug,
    office_slugs: input.officeSlugs,
    verification_code: null,
    created_at: new Date().toISOString(),
  };

  if (!(await durableStoreAvailable())) {
    demoStore().set(extras.id, row);
    return;
  }

  try {
    await sql(
      `insert into booking_requests (
        id, appointment_type, metro_slug, office_slugs, date_start, date_end, time_of_day,
        full_name, email, phone, sms_opt_in, notes, stripe_customer_id, stripe_setup_intent_id, demo_mode
      ) values (
        $1, $2, $3, $4::text[], $5, $6, $7,
        $8, $9, $10, $11, $12, $13, $14, $15
      )`,
      [
        extras.id,
        input.appointmentType,
        input.metroSlug,
        input.officeSlugs,
        input.dateStart,
        input.dateEnd,
        input.timeOfDay,
        input.fullName,
        input.email.toLowerCase(),
        phone,
        input.smsOptIn,
        input.notes || null,
        extras.stripeCustomerId ?? null,
        extras.stripeSetupIntentId ?? null,
        extras.demoMode,
      ],
    );
  } catch (error) {
    if (!isCloudflareWorker()) throw error;
    console.error("[requests] durable store unavailable, using demo memory", error instanceof Error ? error.message : "unknown");
    demoStore().set(extras.id, row);
  }
}

export async function getRequest(id: string): Promise<StoredRequest | null> {
  const cached = demoStore().get(id);
  if (cached) return cached;

  if (!(await durableStoreAvailable())) return null;

  try {
    const rows = await sql<StoredRequest>(
      `select ${REQUEST_COLUMNS} from booking_requests where id = $1`,
      [id],
    );
    return rows[0] ?? null;
  } catch (error) {
    if (!isCloudflareWorker()) throw error;
    return null;
  }
}

export async function getPayRequest(id: string): Promise<PayRequest | null> {
  const cached = demoStore().get(id);
  if (cached) return cached;

  if (!(await durableStoreAvailable())) return null;

  try {
    const rows = await sql<PayRequest>(
      `select ${REQUEST_COLUMNS}, full_name, email, appointment_type, metro_slug, office_slugs
       from booking_requests where id = $1`,
      [id],
    );
    return rows[0] ?? null;
  } catch (error) {
    if (!isCloudflareWorker()) throw error;
    return null;
  }
}

export async function saveStripeCustomerId(id: string, customerId: string): Promise<void> {
  const cached = demoStore().get(id);
  if (cached) {
    demoStore().set(id, { ...cached, stripe_customer_id: customerId });
    return;
  }
  await sql(`update booking_requests set stripe_customer_id = $2 where id = $1`, [id, customerId]);
}

export async function updateSetupIntentId(id: string, setupIntentId: string): Promise<void> {
  const cached = demoStore().get(id);
  if (cached) {
    demoStore().set(id, { ...cached, stripe_setup_intent_id: setupIntentId });
    return;
  }
  await sql(`update booking_requests set stripe_setup_intent_id = $2 where id = $1`, [id, setupIntentId]);
}

export async function getLatestRequestByPhone(phone: string): Promise<(StoredRequest & { phone: string }) | null> {
  const normalized = normalizePhone(phone);
  const cached = [...demoStore().values()]
    .filter((row) => row.phone === normalized)
    .sort((left, right) => right.created_at.localeCompare(left.created_at))[0];
  if (cached) return cached;

  if (!(await durableStoreAvailable())) return null;

  try {
    const rows = await sql<StoredRequest & { phone: string }>(
      `select ${REQUEST_COLUMNS}, phone
       from booking_requests
       where phone = $1
       order by created_at desc
       limit 1`,
      [normalized],
    );
    return rows[0] ?? null;
  } catch (error) {
    if (!isCloudflareWorker()) throw error;
    return null;
  }
}

export async function saveVerificationCode(id: string, code: string): Promise<void> {
  const cached = demoStore().get(id);
  if (cached) {
    demoStore().set(id, { ...cached, verification_code: code });
    return;
  }
  await sql(`update booking_requests set verification_code = $2 where id = $1`, [id, code]);
}

export async function getRequestPhone(id: string): Promise<string | null> {
  const cached = demoStore().get(id);
  if (cached) return cached.phone;

  if (!(await durableStoreAvailable())) return null;

  try {
    const rows = await sql<{ phone: string }>(`select phone from booking_requests where id = $1`, [id]);
    return rows[0]?.phone ?? null;
  } catch (error) {
    if (!isCloudflareWorker()) throw error;
    return null;
  }
}

export async function savePaymentMethod(
  requestId: string,
  setupIntentId: string,
  paymentMethodId: string,
): Promise<boolean> {
  const cached = demoStore().get(requestId);
  if (cached) {
    demoStore().set(requestId, {
      ...cached,
      stripe_setup_intent_id: setupIntentId || cached.stripe_setup_intent_id,
      stripe_payment_method_id: paymentMethodId,
      card_status: "saved",
    });
    return true;
  }

  if (!(await durableStoreAvailable())) return false;

  const rows = await sql<{ id: string }>(
    `update booking_requests
     set stripe_payment_method_id = $1,
         stripe_setup_intent_id = $3,
         card_status = 'saved'
     where id = $2 or stripe_setup_intent_id = $3
     returning id`,
    [paymentMethodId, requestId, setupIntentId],
  );
  return rows.length > 0;
}

export async function markPaymentSucceeded(
  requestId: string,
  paymentIntentId: string,
): Promise<boolean> {
  const cached =
    demoStore().get(requestId) ??
    [...demoStore().values()].find((row) => row.stripe_payment_intent_id === paymentIntentId);
  if (cached) {
    const refunded =
      cached.payment_status === "refunded" ||
      cached.payment_status === "refund_pending" ||
      cached.payment_status === "partially_refunded";
    demoStore().set(cached.id, {
      ...cached,
      status: "confirmed",
      payment_status: refunded ? cached.payment_status : "paid",
      stripe_payment_intent_id: paymentIntentId,
    });
    return true;
  }

  if (!(await durableStoreAvailable())) return false;

  const rows = await sql<{ id: string }>(
    `update booking_requests
     set stripe_payment_intent_id = $1,
         status = 'confirmed',
         payment_status = case
           when payment_status in ('refunded', 'refund_pending', 'partially_refunded')
             then payment_status
           else 'paid'
         end
     where id = $2 or stripe_payment_intent_id = $1
     returning id`,
    [paymentIntentId, requestId],
  );
  return rows.length > 0;
}

export async function getRequestByPaymentIntent(
  paymentIntentId: string,
): Promise<StoredRequest | null> {
  const cached = [...demoStore().values()].find(
    (row) => row.stripe_payment_intent_id === paymentIntentId,
  );
  if (cached) return cached;

  if (!(await durableStoreAvailable())) return null;

  try {
    const rows = await sql<StoredRequest>(
      `select ${REQUEST_COLUMNS} from booking_requests where stripe_payment_intent_id = $1`,
      [paymentIntentId],
    );
    return rows[0] ?? null;
  } catch (error) {
    if (!isCloudflareWorker()) throw error;
    return null;
  }
}

export async function markRefunded(input: {
  requestId?: string;
  paymentIntentId?: string | null;
  refundId: string;
  paymentStatus: "refunded" | "refund_pending" | "partially_refunded" | "paid";
  refundedAt?: string | null;
}): Promise<boolean> {
  const requestId = input.requestId?.trim() ?? "";
  const paymentIntentId = input.paymentIntentId?.trim() ?? "";
  const refundedAt =
    input.paymentStatus === "refunded" ? (input.refundedAt ?? new Date().toISOString()) : null;

  const cached =
    (requestId ? demoStore().get(requestId) : undefined) ??
    [...demoStore().values()].find(
      (row) =>
        (paymentIntentId && row.stripe_payment_intent_id === paymentIntentId) ||
        row.stripe_refund_id === input.refundId,
    );
  if (cached) {
    demoStore().set(cached.id, {
      ...cached,
      stripe_refund_id: input.refundId,
      refunded_at: refundedAt ?? cached.refunded_at,
      payment_status: input.paymentStatus,
    });
    return true;
  }

  if (!(await durableStoreAvailable())) return false;

  const rows = await sql<{ id: string }>(
    `update booking_requests
     set stripe_refund_id = $1,
         refunded_at = coalesce($2, refunded_at),
         payment_status = $3
     where id = $4
        or stripe_payment_intent_id = $5
        or stripe_refund_id = $1
     returning id`,
    [input.refundId, refundedAt, input.paymentStatus, requestId, paymentIntentId],
  );
  return rows.length > 0;
}

export async function markConfirmed(id: string, paymentIntentId: string | null): Promise<void> {
  const cached = demoStore().get(id);
  if (cached) {
    demoStore().set(id, {
      ...cached,
      status: "confirmed",
      payment_status: paymentIntentId ? "paid" : "demo-unpaid",
      stripe_payment_intent_id: paymentIntentId,
    });
    return;
  }

  await sql(
    `update booking_requests
     set status = 'confirmed',
         payment_status = $2,
         stripe_payment_intent_id = $3
     where id = $1`,
    [id, paymentIntentId ? "paid" : "demo-unpaid", paymentIntentId],
  );
}
