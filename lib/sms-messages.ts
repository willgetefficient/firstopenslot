import { durableStoreAvailable, isCloudflareWorker, sql } from "@/lib/db";
import { normalizePhone } from "@/lib/validation";

export type SmsDirection = "inbound" | "outbound";

export type SmsMessage = {
  id: string;
  request_id: string | null;
  direction: SmsDirection;
  from_number: string;
  to_number: string;
  body: string;
  twilio_sid: string | null;
  created_at: string;
};

const memory = globalThis as unknown as { fosSmsMessages?: SmsMessage[] };

function demoMessages(): SmsMessage[] {
  memory.fosSmsMessages ??= [];
  return memory.fosSmsMessages;
}

export async function logSmsMessage(input: {
  requestId?: string | null;
  direction: SmsDirection;
  fromNumber: string;
  toNumber: string;
  body: string;
  twilioSid?: string | null;
}): Promise<SmsMessage> {
  const row: SmsMessage = {
    id: crypto.randomUUID(),
    request_id: input.requestId ?? null,
    direction: input.direction,
    from_number: normalizePhone(input.fromNumber) || input.fromNumber,
    to_number: normalizePhone(input.toNumber) || input.toNumber,
    body: input.body,
    twilio_sid: input.twilioSid ?? null,
    created_at: new Date().toISOString(),
  };

  if (!(await durableStoreAvailable())) {
    demoMessages().push(row);
    return row;
  }

  try {
    await sql(
      `insert into sms_messages (
        id, request_id, direction, from_number, to_number, body, twilio_sid, created_at
      ) values ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        row.id,
        row.request_id,
        row.direction,
        row.from_number,
        row.to_number,
        row.body,
        row.twilio_sid,
        row.created_at,
      ],
    );
    return row;
  } catch (error) {
    if (!isCloudflareWorker()) throw error;
    console.error("[sms] durable log unavailable, using demo memory", error instanceof Error ? error.message : "unknown");
    demoMessages().push(row);
    return row;
  }
}

export async function listSmsThread(requestId: string): Promise<SmsMessage[]> {
  const cached = demoMessages().filter((message) => message.request_id === requestId);
  if (!(await durableStoreAvailable())) return cached;

  try {
    const rows = await sql<SmsMessage>(
      `select id, request_id, direction, from_number, to_number, body, twilio_sid, created_at
       from sms_messages
       where request_id = $1
       order by created_at asc`,
      [requestId],
    );
    return rows.length > 0 ? rows : cached;
  } catch (error) {
    if (!isCloudflareWorker()) throw error;
    return cached;
  }
}
