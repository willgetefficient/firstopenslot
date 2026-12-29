import { inboundSmsReply } from "@/lib/sms";
import {
  formParams,
  twilioSignatureRequired,
  twimlEmpty,
  twimlMessage,
  validTwilioSignature,
} from "@/lib/twilio-webhook";

function xml(body: string, status = 200): Response {
  return new Response(body, {
    status,
    headers: { "Content-Type": "text/xml; charset=utf-8" },
  });
}

export async function POST(request: Request) {
  const raw = await request.text();
  const params = formParams(raw);
  const from = params.From?.trim() ?? "";
  const to = params.To?.trim() ?? "";
  const body = params.Body ?? "";
  const messageSid = params.MessageSid?.trim() ?? "";

  if (twilioSignatureRequired(request)) {
    const signature = request.headers.get("x-twilio-signature")?.trim() ?? "";
    if (!(await validTwilioSignature(request, params, signature))) {
      return xml(twimlMessage("Invalid signature."), 403);
    }
  }

  if (!from) {
    return xml(twimlMessage("Missing sender."), 400);
  }

  const reply = await inboundSmsReply({ from, to, body, messageSid });
  if (!reply) return xml(twimlEmpty());
  return xml(twimlMessage(reply));
}
