import { BRAND, CANONICAL_ORIGIN, SUPPORT_EMAIL } from "@/lib/site";
import { logSmsMessage } from "@/lib/sms-messages";
import { canonicalPayUrl } from "@/lib/pay-link";
import { getLatestRequestByPhone, saveVerificationCode } from "@/lib/requests";
import { normalizePhone } from "@/lib/validation";
import { verticalFromAppointmentType } from "@/lib/verticals";

export type SmsSendResult = {
  status: "sent" | "demo";
  sid: string | null;
};

export function twilioConfigured(): boolean {
  const sid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const token = process.env.TWILIO_AUTH_TOKEN?.trim();
  const from = process.env.TWILIO_FROM_NUMBER?.trim();
  const messagingService = process.env.TWILIO_MESSAGING_SERVICE_SID?.trim();
  return Boolean(sid && token && (from || messagingService));
}

function outboundFromNumber(): string {
  return process.env.TWILIO_FROM_NUMBER?.trim() || "firstopenslot";
}

export async function sendSms(
  to: string,
  body: string,
  requestId?: string | null,
): Promise<SmsSendResult> {
  const destination = normalizePhone(to) || to;
  if (!twilioConfigured()) {
    console.info(`[sms:demo] queued a ${BRAND} text for request follow-up`);
    const sid = `demo-${crypto.randomUUID()}`;
    await logSmsMessage({
      requestId,
      direction: "outbound",
      fromNumber: outboundFromNumber(),
      toNumber: destination,
      body,
      twilioSid: sid,
    });
    return { status: "demo", sid };
  }

  const sid = process.env.TWILIO_ACCOUNT_SID!.trim();
  const token = process.env.TWILIO_AUTH_TOKEN!.trim();
  const from = process.env.TWILIO_FROM_NUMBER?.trim();
  const messagingService = process.env.TWILIO_MESSAGING_SERVICE_SID?.trim();

  const params = new URLSearchParams({ To: destination, Body: body });
  if (messagingService) params.set("MessagingServiceSid", messagingService);
  else if (from) params.set("From", from);

  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${sid}:${token}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
  });

  if (!response.ok) {
    console.error("[sms] Twilio rejected the message", response.status);
    throw new Error("Could not send the confirmation text.");
  }

  const payload = (await response.json().catch(() => null)) as { sid?: string } | null;
  const messageSid = payload?.sid?.trim() || null;
  await logSmsMessage({
    requestId,
    direction: "outbound",
    fromNumber: from || outboundFromNumber(),
    toNumber: destination,
    body,
    twilioSid: messageSid,
  });
  return { status: "sent", sid: messageSid };
}

export function appointmentConfirmedMessage(charged: boolean, appointmentNoun = "DPS appointment"): string {
  if (charged) {
    return `${BRAND}: Your ${appointmentNoun} is confirmed. The $39 concierge fee has been charged. Reply STOP to opt out.`;
  }
  return `${BRAND}: Your ${appointmentNoun} is confirmed. The $39 concierge fee has not been charged yet. Reply STOP to opt out.`;
}

export function intakeReceivedMessage(reference: string, payUrl?: string | null): string {
  if (payUrl) {
    return `${BRAND}: Request ${reference} received! Finish saving your card ($0 today, $39 only when booked): ${payUrl}`;
  }
  return `${BRAND}: We received request ${reference}. We will text this number when a matching slot opens. Reply STOP to opt out. We are an independent concierge, not a government agency.`;
}

function otpCode(body: string): string | null {
  const match = body.match(/(?:^|\b)(\d{4,8})(?:\b|$)/);
  return match?.[1] ?? null;
}

export async function inboundSmsReply(input: {
  from: string;
  to: string;
  body: string;
  messageSid?: string | null;
}): Promise<string> {
  const from = normalizePhone(input.from) || input.from;
  const to = normalizePhone(input.to) || input.to;
  const text = input.body.trim();
  const command = text.toUpperCase();
  const request = await getLatestRequestByPhone(from);

  await logSmsMessage({
    requestId: request?.id ?? null,
    direction: "inbound",
    fromNumber: from,
    toNumber: to,
    body: text,
    twilioSid: input.messageSid ?? null,
  });

  let reply: string;
  if (!request) {
    reply = `${BRAND}: We could not find a request for this number. Start at ${CANONICAL_ORIGIN}/texas-dps/book`;
  } else if (command === "PAY" || command === "LINK") {
    if (request.card_status === "saved" || request.stripe_payment_method_id) {
      reply = `${BRAND}: Your card is already saved for ${request.id}. $0 charged today.`;
    } else {
      const payUrl = await canonicalPayUrl(request.id);
      reply = payUrl
        ? `${BRAND}: Save your card here ($0 today, $39 only when booked): ${payUrl}`
        : `${BRAND}: Card setup is not available right now. We will text you when it is ready.`;
    }
  } else if (command === "STATUS") {
    reply = `${BRAND}: Request ${request.id} is ${request.status}. Card status: ${request.card_status || "pending"}.`;
  } else if (command === "HELP") {
    const vertical = verticalFromAppointmentType(request.appointment_type);
    reply = `${BRAND}: Text PAY for your card link or STATUS for an update. Reply with your ${vertical.codeNoun} when a slot opens. Support: ${SUPPORT_EMAIL}. We are not ${vertical.agency}.`;
  } else {
    const code = otpCode(text);
    if (code) {
      await saveVerificationCode(request.id, code);
      reply = `${BRAND}: We received your verification code for ${request.id} and are applying it now.`;
    } else {
      reply = `${BRAND}: We received your text and will follow up. Text PAY for your card link or STATUS for an update.`;
    }
  }

  await logSmsMessage({
    requestId: request?.id ?? null,
    direction: "outbound",
    fromNumber: to,
    toNumber: from,
    body: reply,
    twilioSid: null,
  });

  return reply;
}
