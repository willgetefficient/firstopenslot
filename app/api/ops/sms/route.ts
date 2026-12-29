import { NextResponse } from "next/server";
import { opsAuthorized, opsConfigured } from "@/lib/ops-auth";
import { REQUEST_ID_PATTERN } from "@/lib/pay-link";
import { getRequest, getRequestPhone } from "@/lib/requests";
import { sendSms } from "@/lib/sms";
import { listSmsThread } from "@/lib/sms-messages";
import { normalizePhone } from "@/lib/validation";

function unauthorized() {
  if (!opsConfigured()) {
    return NextResponse.json(
      { error: "Ops SMS is not configured in this environment." },
      { status: 503 },
    );
  }
  return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
}

export async function GET(request: Request) {
  if (!opsConfigured() || !opsAuthorized(request)) return unauthorized();

  const requestId = new URL(request.url).searchParams.get("requestId")?.trim() ?? "";
  if (!REQUEST_ID_PATTERN.test(requestId)) {
    return NextResponse.json({ error: "Unknown request." }, { status: 400 });
  }

  const existing = await getRequest(requestId);
  if (!existing) return NextResponse.json({ error: "Unknown request." }, { status: 404 });

  const messages = await listSmsThread(requestId);
  return NextResponse.json({ ok: true, requestId, messages });
}

export async function POST(request: Request) {
  if (!opsConfigured() || !opsAuthorized(request)) return unauthorized();

  const body = (await request.json().catch(() => null)) as
    | { requestId?: string; to?: string; message?: string }
    | null;
  const requestId = body?.requestId?.trim() ?? "";
  const message = body?.message?.trim() ?? "";
  let to = body?.to?.trim() ?? "";

  if (!message) {
    return NextResponse.json({ error: "Message is required." }, { status: 400 });
  }
  if (requestId && !REQUEST_ID_PATTERN.test(requestId)) {
    return NextResponse.json({ error: "Unknown request." }, { status: 400 });
  }

  if (requestId) {
    const existing = await getRequest(requestId);
    const phone = await getRequestPhone(requestId);
    if (!existing || !phone) {
      return NextResponse.json({ error: "Unknown request." }, { status: 404 });
    }
    if (!to) to = phone;
  }

  to = normalizePhone(to) || to;
  if (!to) {
    return NextResponse.json({ error: "A destination number is required." }, { status: 400 });
  }

  try {
    const sent = await sendSms(to, message, requestId || null);
    return NextResponse.json({ ok: true, sid: sent.sid, to });
  } catch {
    return NextResponse.json({ error: "Could not send the text." }, { status: 502 });
  }
}
