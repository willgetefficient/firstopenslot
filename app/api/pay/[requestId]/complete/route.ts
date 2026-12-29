import { NextResponse } from "next/server";
import { REQUEST_ID_PATTERN, verifyPayToken } from "@/lib/pay-link";
import { getPayRequest, savePaymentMethod } from "@/lib/requests";
import { retrieveSetupIntent, stripeObjectId } from "@/lib/stripe";

export async function POST(
  request: Request,
  context: { params: Promise<{ requestId: string }> },
) {
  const { requestId } = await context.params;
  const body = (await request.json().catch(() => null)) as
    | { t?: string; setupIntentId?: string }
    | null;
  const token = body?.t?.trim() ?? "";
  const setupIntentId = body?.setupIntentId?.trim() ?? "";

  if (!REQUEST_ID_PATTERN.test(requestId) || !(await verifyPayToken(requestId, token))) {
    return NextResponse.json({ error: "This payment link is invalid." }, { status: 404 });
  }
  if (!setupIntentId.startsWith("seti_")) {
    return NextResponse.json({ error: "Missing setup confirmation." }, { status: 400 });
  }

  const row = await getPayRequest(requestId);
  if (!row) return NextResponse.json({ error: "This payment link is invalid." }, { status: 404 });
  if (row.card_status === "saved" || row.stripe_payment_method_id) {
    return NextResponse.json({ ok: true, requestId, cardStatus: "saved", alreadySaved: true });
  }

  const setupIntent = await retrieveSetupIntent(setupIntentId);
  if (!setupIntent || setupIntent.status !== "succeeded") {
    return NextResponse.json({ error: "The card was not saved." }, { status: 409 });
  }
  if (setupIntent.metadata?.requestId && setupIntent.metadata.requestId !== requestId) {
    return NextResponse.json({ error: "This payment link is invalid." }, { status: 404 });
  }
  if (row.stripe_setup_intent_id && row.stripe_setup_intent_id !== setupIntent.id) {
    return NextResponse.json({ error: "This payment link is invalid." }, { status: 404 });
  }

  const paymentMethodId = stripeObjectId(setupIntent.payment_method);
  if (!paymentMethodId) {
    return NextResponse.json({ error: "The card was not saved." }, { status: 409 });
  }

  const saved = await savePaymentMethod(requestId, setupIntent.id, paymentMethodId);
  if (!saved) {
    return NextResponse.json({ error: "Could not record the saved card." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, requestId, cardStatus: "saved" });
}
