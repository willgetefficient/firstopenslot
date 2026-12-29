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
  vertical?: string | null;
  alerts_paused?: number | boolean | null;
  alert_expires_at?: string | null;
  matching_slot_found?: number | boolean | null;
  stripe_checkout_session_id?: string | null;
  booked_at?: string | null;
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
  date_start: string;
  date_end: string;
};

export type PayRequest = StoredRequest & {
  full_name: string;
  email: string;
  appointment_type: string;
  metro_slug: string;
  office_slugs: string[] | string;
};

const REQUEST_COLUMNS =
  "id, status, appointment_type, stripe_customer_id, stripe_setup_intent_id, stripe_payment_method_id, stripe_payment_intent_id, stripe_refund_id, refunded_at, payment_status, card_status, vertical, alerts_paused, alert_expires_at, matching_slot_found, stripe_checkout_session_id, booked_at";

const OPEN_STATUSES = new Set(["received", "pending_payment", "active", "paused"]);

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
    status?: string;
  },
): Promise<void> {
  const phone = normalizePhone(input.phone);
  const row: MemoryRequest = {
    id: extras.id,
    status: extras.status ?? "received",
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
    date_start: input.dateStart,
    date_end: input.dateEnd,
    vertical: input.vertical,
    alerts_paused: 0,
    alert_expires_at: null,
    matching_slot_found: 0,
    stripe_checkout_session_id: null,
    booked_at: null,
  };

  if (!(await durableStoreAvailable())) {
    demoStore().set(extras.id, row);
    return;
  }

  try {
    await sql(
      `insert into booking_requests (
        id, status, appointment_type, metro_slug, office_slugs, date_start, date_end, time_of_day,
        full_name, email, phone, sms_opt_in, notes, stripe_customer_id, stripe_setup_intent_id, demo_mode,
        vertical, conditional_approved
      ) values (
        $1, $2, $3, $4, $5::text[], $6, $7, $8,
        $9, $10, $11, $12, $13, $14, $15, $16,
        $17, $18
      )`,
      [
        extras.id,
        extras.status ?? "received",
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
        input.vertical,
        input.conditionalApproved ?? null,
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
  return getLatestOpenRequestByPhone(phone);
}

export async function getLatestOpenRequestByPhone(
  phone: string,
): Promise<(StoredRequest & { phone: string }) | null> {
  const normalized = normalizePhone(phone);
  const cachedRows = [...demoStore().values()]
    .filter((row) => row.phone === normalized)
    .sort((left, right) => right.created_at.localeCompare(left.created_at));
  const cachedOpen = cachedRows.find((row) => OPEN_STATUSES.has(row.status));
  if (cachedOpen) return cachedOpen;
  if (cachedRows[0]) return cachedRows[0];

  if (!(await durableStoreAvailable())) return null;

  try {
    const rows = await sql<StoredRequest & { phone: string }>(
      `select ${REQUEST_COLUMNS}, phone
       from booking_requests
       where phone = $1
       order by created_at desc
       limit 20`,
      [normalized],
    );
    return rows.find((row) => OPEN_STATUSES.has(row.status)) ?? rows[0] ?? null;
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
    const deactivate = input.paymentStatus === "refunded" && isAlertVertical(cached);
    demoStore().set(cached.id, {
      ...cached,
      stripe_refund_id: input.refundId,
      refunded_at: refundedAt ?? cached.refunded_at,
      payment_status: input.paymentStatus,
      status: deactivate ? "refunded" : cached.status,
      alerts_paused: deactivate ? 1 : cached.alerts_paused,
    });
    return true;
  }

  if (!(await durableStoreAvailable())) return false;

  const rows = await sql<{ id: string }>(
    `update booking_requests
     set stripe_refund_id = $1,
         refunded_at = coalesce($2, refunded_at),
         payment_status = $3,
         status = case
           when $3 = 'refunded' and (vertical = 'global-entry' or appointment_type in ('global-entry-interview', 'nexus-interview'))
             then 'refunded'
           else status
         end,
         alerts_paused = case
           when $3 = 'refunded' and (vertical = 'global-entry' or appointment_type in ('global-entry-interview', 'nexus-interview'))
             then 1
           else alerts_paused
         end
     where id = $4
        or stripe_payment_intent_id = $5
        or stripe_refund_id = $1
     returning id`,
    [input.refundId, refundedAt, input.paymentStatus, requestId, paymentIntentId],
  );
  return rows.length > 0;
}

function isAlertVertical(row: StoredRequest): boolean {
  return (
    row.vertical === "global-entry" ||
    row.appointment_type === "global-entry-interview" ||
    row.appointment_type === "nexus-interview"
  );
}

export function isGlobalEntryRequest(row: StoredRequest | null | undefined): boolean {
  return Boolean(row && isAlertVertical(row));
}

export function alertsArePaused(row: StoredRequest): boolean {
  return row.alerts_paused === true || row.alerts_paused === 1 || row.status === "paused";
}

export async function saveCheckoutSessionId(id: string, sessionId: string): Promise<void> {
  const cached = demoStore().get(id);
  if (cached) {
    demoStore().set(id, { ...cached, stripe_checkout_session_id: sessionId });
    return;
  }
  await sql(`update booking_requests set stripe_checkout_session_id = $2 where id = $1`, [id, sessionId]);
}

export async function activateAlertRequest(input: {
  requestId: string;
  paymentIntentId: string | null;
  checkoutSessionId?: string | null;
  expiresAt: string;
}): Promise<boolean> {
  const cached =
    demoStore().get(input.requestId) ??
    [...demoStore().values()].find(
      (row) =>
        (input.paymentIntentId && row.stripe_payment_intent_id === input.paymentIntentId) ||
        (input.checkoutSessionId && row.stripe_checkout_session_id === input.checkoutSessionId),
    );
  if (cached) {
    if (cached.status === "refunded" || cached.payment_status === "refunded") return true;
    demoStore().set(cached.id, {
      ...cached,
      status: "active",
      payment_status: "paid",
      stripe_payment_intent_id: input.paymentIntentId ?? cached.stripe_payment_intent_id,
      stripe_checkout_session_id: input.checkoutSessionId ?? cached.stripe_checkout_session_id,
      alert_expires_at: input.expiresAt,
      alerts_paused: 0,
    });
    return true;
  }

  if (!(await durableStoreAvailable())) return false;

  const rows = await sql<{ id: string }>(
    `update booking_requests
     set status = 'active',
         payment_status = case
           when payment_status in ('refunded', 'refund_pending', 'partially_refunded')
             then payment_status
           else 'paid'
         end,
         stripe_payment_intent_id = coalesce($2, stripe_payment_intent_id),
         stripe_checkout_session_id = coalesce($3, stripe_checkout_session_id),
         alert_expires_at = $4,
         alerts_paused = 0
     where id = $1
        or stripe_payment_intent_id = $2
        or stripe_checkout_session_id = $3
     returning id`,
    [input.requestId, input.paymentIntentId, input.checkoutSessionId ?? null, input.expiresAt],
  );
  return rows.length > 0;
}

export async function setAlertPaused(id: string, paused: boolean): Promise<boolean> {
  const cached = demoStore().get(id);
  if (cached) {
    if (!OPEN_STATUSES.has(cached.status) && cached.status !== "paused") return false;
    demoStore().set(id, {
      ...cached,
      status: paused ? "paused" : "active",
      alerts_paused: paused ? 1 : 0,
    });
    return true;
  }
  const rows = await sql<{ id: string }>(
    `update booking_requests
     set status = $2,
         alerts_paused = $3
     where id = $1
       and status in ('active', 'paused', 'pending_payment')
     returning id`,
    [id, paused ? "paused" : "active", paused ? 1 : 0],
  );
  return rows.length > 0;
}

export async function markAlertBooked(id: string): Promise<boolean> {
  const bookedAt = new Date().toISOString();
  const cached = demoStore().get(id);
  if (cached) {
    demoStore().set(id, {
      ...cached,
      status: "booked",
      booked_at: bookedAt,
      alerts_paused: 1,
      matching_slot_found: 1,
    });
    return true;
  }
  const rows = await sql<{ id: string }>(
    `update booking_requests
     set status = 'booked',
         booked_at = $2,
         alerts_paused = 1,
         matching_slot_found = 1
     where id = $1
     returning id`,
    [id, bookedAt],
  );
  return rows.length > 0;
}

export async function markMatchingSlotFound(id: string): Promise<void> {
  const cached = demoStore().get(id);
  if (cached) {
    demoStore().set(id, { ...cached, matching_slot_found: 1 });
    return;
  }
  await sql(`update booking_requests set matching_slot_found = 1 where id = $1`, [id]);
}

export async function listExpiredUnmatchedAlerts(nowIso: string): Promise<StoredRequest[]> {
  const cached = [...demoStore().values()].filter(
    (row) =>
      isAlertVertical(row) &&
      (row.status === "active" || row.status === "paused") &&
      row.payment_status === "paid" &&
      !row.matching_slot_found &&
      row.alert_expires_at &&
      row.alert_expires_at <= nowIso,
  );
  if (cached.length) return cached;
  if (!(await durableStoreAvailable())) return [];
  try {
    return await sql<StoredRequest>(
      `select ${REQUEST_COLUMNS}
       from booking_requests
       where (vertical = 'global-entry' or appointment_type in ('global-entry-interview', 'nexus-interview'))
         and status in ('active', 'paused')
         and payment_status = 'paid'
         and coalesce(matching_slot_found, 0) = 0
         and alert_expires_at is not null
         and alert_expires_at <= $1`,
      [nowIso],
    );
  } catch (error) {
    if (!isCloudflareWorker()) throw error;
    return [];
  }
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
