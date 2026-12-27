import { NextResponse } from "next/server";
import { loadPaySession } from "@/lib/pay-session";

export async function GET(
  request: Request,
  context: { params: Promise<{ requestId: string }> },
) {
  const { requestId } = await context.params;
  const token = new URL(request.url).searchParams.get("t")?.trim() ?? "";
  const session = await loadPaySession(requestId, token);
  if (!session.ok) {
    return NextResponse.json({ error: session.error }, { status: session.status });
  }
  return NextResponse.json(session);
}
