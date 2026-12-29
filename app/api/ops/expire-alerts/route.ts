import { NextResponse } from "next/server";
import { expireUnmatchedAlerts } from "@/lib/alerts";
import { opsAuthorized, opsConfigured } from "@/lib/ops-auth";

export async function POST(request: Request) {
  if (!opsConfigured()) {
    return NextResponse.json(
      { error: "Ops alert expiry is not configured in this environment." },
      { status: 503 },
    );
  }
  if (!opsAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const result = await expireUnmatchedAlerts();
  return NextResponse.json({ ok: true, ...result });
}
