import { NextResponse } from "next/server";
import { payLinkOrigin } from "@/lib/pay-link";
import { startSetupCheckout } from "@/lib/pay-session";

async function checkoutResponse(request: Request, requestId: string, token: string) {
  const started = await startSetupCheckout(requestId, token, payLinkOrigin(request));
  if (!started.ok) {
    return NextResponse.json({ error: started.error }, { status: started.status });
  }
  if (started.saved) {
    return NextResponse.json({ ok: true, saved: true, requestId });
  }
  if (started.demo) {
    return NextResponse.json(
      { error: "Card setup is not available right now.", demo: true, requestId },
      { status: 503 },
    );
  }

  const wantsJson = request.headers.get("accept")?.includes("application/json");
  if (request.method === "GET" && !wantsJson) {
    return NextResponse.redirect(started.url, 303);
  }
  return NextResponse.json({ ok: true, requestId, url: started.url });
}

export async function GET(
  request: Request,
  context: { params: Promise<{ requestId: string }> },
) {
  const { requestId } = await context.params;
  const token = new URL(request.url).searchParams.get("t")?.trim() ?? "";
  return checkoutResponse(request, requestId, token);
}

export async function POST(
  request: Request,
  context: { params: Promise<{ requestId: string }> },
) {
  const { requestId } = await context.params;
  const body = (await request.json().catch(() => null)) as { t?: string } | null;
  const token = body?.t?.trim() || new URL(request.url).searchParams.get("t")?.trim() || "";
  return checkoutResponse(request, requestId, token);
}
