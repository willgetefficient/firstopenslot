import { NextResponse } from "next/server";
import { opsAuthorized, opsConfigured } from "@/lib/ops-auth";
import { REQUEST_ID_PATTERN } from "@/lib/pay-link";
import { getRequest, getRequestPhone, isGlobalEntryRequest, markMatchingSlotFound } from "@/lib/requests";
import { sendSms } from "@/lib/sms";
import { BRAND } from "@/lib/site";

export async function POST(request: Request) {
  if (!opsConfigured()) {
    return NextResponse.json(
      { error: "Ops slot alerts are not configured in this environment." },
      { status: 503 },
    );
  }
  if (!opsAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as
    | { requestId?: string; bookingUrl?: string; centerName?: string }
    | null;
  const requestId = body?.requestId?.trim() ?? "";
  const bookingUrl = body?.bookingUrl?.trim() ?? "";
  if (!REQUEST_ID_PATTERN.test(requestId)) {
    return NextResponse.json({ error: "Unknown request." }, { status: 400 });
  }
  if (!/^https:\/\//.test(bookingUrl)) {
    return NextResponse.json({ error: "Send an https booking URL." }, { status: 400 });
  }

  const existing = await getRequest(requestId);
  if (!existing) return NextResponse.json({ error: "Unknown request." }, { status: 404 });
  if (!isGlobalEntryRequest(existing)) {
    return NextResponse.json({ error: "Slot alerts are only for Global Entry / NEXUS requests." }, { status: 409 });
  }
  if (existing.status !== "active") {
    return NextResponse.json({ error: "Alerts are not active for this request." }, { status: 409 });
  }

  await markMatchingSlotFound(requestId);
  const phone = await getRequestPhone(requestId);
  if (phone) {
    const center = body?.centerName?.trim() || "a selected enrollment center";
    await sendSms(
      phone,
      `${BRAND}: A matching interview opened at ${center}. Book it yourself: ${bookingUrl} Reply BOOKED after you schedule it, or PAUSE to stop alerts.`,
      requestId,
    );
  }

  return NextResponse.json({ ok: true, requestId });
}
