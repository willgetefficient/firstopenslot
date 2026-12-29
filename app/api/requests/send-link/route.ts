import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { REQUEST_ID_PATTERN, canonicalPayUrl, verifyPayToken } from "@/lib/pay-link";
import { getRequestPhone } from "@/lib/requests";
import { intakeReceivedMessage, sendSms } from "@/lib/sms";

export async function POST(request: Request) {
  if (!rateLimit(`send-link:${clientKey(request)}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many texts. Try again later." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as
    | { requestId?: string; token?: string }
    | null;
  const requestId = body?.requestId?.trim() ?? "";
  const token = body?.token?.trim() ?? "";
  if (!REQUEST_ID_PATTERN.test(requestId) || !(await verifyPayToken(requestId, token))) {
    return NextResponse.json({ error: "This payment link is invalid." }, { status: 404 });
  }

  const phone = await getRequestPhone(requestId);
  const payUrl = await canonicalPayUrl(requestId);
  if (!payUrl) {
    return NextResponse.json({ error: "Payment links are not configured." }, { status: 503 });
  }
  if (!phone) {
    return NextResponse.json({ error: "Could not send the card link." }, { status: 404 });
  }

  try {
    const sms = await sendSms(phone, intakeReceivedMessage(requestId, payUrl), requestId);
    return NextResponse.json({ ok: true, requestId, sms: sms.status });
  } catch {
    return NextResponse.json({ error: "Could not send the card link." }, { status: 502 });
  }
}
