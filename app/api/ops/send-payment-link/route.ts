import { NextResponse } from "next/server";
import { opsAuthorized, opsConfigured } from "@/lib/ops-auth";
import { REQUEST_ID_PATTERN, buildPayUrl } from "@/lib/pay-link";
import { getRequest, getRequestPhone } from "@/lib/requests";
import { intakeReceivedMessage, sendSms } from "@/lib/sms";

export async function POST(request: Request) {
  if (!opsConfigured()) {
    return NextResponse.json(
      { error: "Ops payment links are not configured in this environment." },
      { status: 503 },
    );
  }
  if (!opsAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { requestId?: string } | null;
  const requestId = body?.requestId?.trim() ?? "";
  if (!REQUEST_ID_PATTERN.test(requestId)) {
    return NextResponse.json({ error: "Unknown request." }, { status: 400 });
  }

  const existing = await getRequest(requestId);
  const phone = await getRequestPhone(requestId);
  const url = await buildPayUrl(requestId, request);
  if (!url) {
    return NextResponse.json({ error: "Payment links are not configured." }, { status: 503 });
  }
  if (!existing || !phone) {
    return NextResponse.json({ error: "Unknown request." }, { status: 404 });
  }

  try {
    await sendSms(phone, intakeReceivedMessage(requestId, url), requestId);
  } catch {
    return NextResponse.json({ error: "Could not send the payment link." }, { status: 502 });
  }

  return NextResponse.json({ ok: true, requestId, url });
}
