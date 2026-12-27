import { Suspense } from "react";
import { PayCardClient } from "@/components/PayCardClient";
import { loadPaySession } from "@/lib/pay-session";
import { DISCLAIMER } from "@/lib/site";

export const metadata = {
  title: "Save your card",
  robots: { index: false, follow: false },
};

export default async function PayPage({
  params,
  searchParams,
}: {
  params: Promise<{ requestId: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-8">
      <Suspense fallback={<p className="text-muted">Opening your card link…</p>}>
        <PayCard params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function PayCard({
  params,
  searchParams,
}: {
  params: Promise<{ requestId: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const { requestId } = await params;
  const { t } = await searchParams;
  const token = t?.trim() ?? "";
  const session = await loadPaySession(requestId, token);

  if (!session.ok) {
    return (
      <div className="rounded-3xl border border-line bg-paper p-6">
        <h1 className="font-display text-3xl text-navy">
          {session.status === 404 ? "Link unavailable" : "Card setup unavailable"}
        </h1>
        <p className="mt-3 leading-7 text-muted">{session.error}</p>
      </div>
    );
  }

  if (session.saved) {
    return (
      <div className="rounded-3xl border border-line bg-paper p-6 shadow-sm">
        <p className="text-sm font-semibold text-good">Card already saved — $0 charged today</p>
        <h1 className="mt-2 font-display text-3xl text-navy">You are all set</h1>
        <p className="mt-3 leading-7 text-muted">
          Reference {session.requestId}. We will text you when a matching DPS slot opens.
        </p>
        <p className="mt-4 text-sm leading-6 text-muted">{DISCLAIMER}</p>
      </div>
    );
  }

  return <PayCardClient requestId={requestId} token={token} />;
}
