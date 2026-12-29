import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { completeSetupCheckout, loadPaySession, startSetupCheckout } from "@/lib/pay-session";
import { originFromHeaders } from "@/lib/pay-link";
import { DISCLAIMER } from "@/lib/site";

export const metadata = {
  title: "Save your payment method",
  robots: { index: false, follow: false },
};

export default function PayPage({
  params,
  searchParams,
}: {
  params: Promise<{ requestId: string }>;
  searchParams: Promise<{ t?: string; status?: string; session_id?: string }>;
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
  searchParams: Promise<{ t?: string; status?: string; session_id?: string }>;
}) {
  const { requestId } = await params;
  const query = await searchParams;
  const token = query.t?.trim() ?? "";
  const status = query.status?.trim() ?? "";
  const sessionId = query.session_id?.trim() ?? "";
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
    return <SavedConfirmation requestId={session.requestId} already />;
  }

  if (status === "saved") {
    const completed = await completeSetupCheckout(requestId, token, sessionId);
    if (completed.ok) {
      return <SavedConfirmation requestId={completed.requestId} already={false} />;
    }
    return (
      <div className="rounded-3xl border border-line bg-paper p-6">
        <h1 className="font-display text-3xl text-navy">Card setup unavailable</h1>
        <p className="mt-3 leading-7 text-muted">{completed.error}</p>
      </div>
    );
  }

  if (status === "canceled") {
    const continueHref = `/pay/${encodeURIComponent(requestId)}?t=${encodeURIComponent(token)}`;
    return (
      <div className="rounded-3xl border border-line bg-paper p-6 shadow-sm">
        <p className="text-sm font-semibold text-gold">Nothing was charged</p>
        <h1 className="mt-2 font-display text-3xl text-navy">Card setup canceled</h1>
        <p className="mt-3 leading-7 text-muted">
          No payment method was saved, and $0 was charged. You can continue with Apple Pay, Google
          Pay, Link, or a card when you are ready.
        </p>
        <a
          href={continueHref}
          className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-navy px-5 text-center font-semibold text-paper"
        >
          Continue with Apple Pay, Link, or Card
        </a>
        <p className="mt-4 text-sm leading-6 text-muted">{DISCLAIMER}</p>
      </div>
    );
  }

  if (session.checkout) {
    const started = await startSetupCheckout(requestId, token, originFromHeaders(await headers()));
    if (started.ok && !started.saved && !started.demo) {
      redirect(started.url);
    }
    if (started.ok && started.saved) {
      return <SavedConfirmation requestId={started.requestId} already />;
    }
    return (
      <div className="rounded-3xl border border-line bg-paper p-6">
        <h1 className="font-display text-3xl text-navy">Card setup unavailable</h1>
        <p className="mt-3 leading-7 text-muted">
          {started.ok ? "Card setup is not available right now." : started.error}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-line bg-paper p-6 shadow-sm">
      <p className="text-sm font-semibold text-gold">Demo mode</p>
      <h1 className="mt-2 font-display text-3xl text-navy">Hi {session.firstName}</h1>
      <p className="mt-3 leading-7 text-muted">
        {session.serviceLabel} · {session.place}. Reference {session.requestId}. Stripe is not
        configured here, so no payment method was saved and $0 was charged.
      </p>
      <p className="mt-4 text-sm leading-6 text-muted">{DISCLAIMER}</p>
    </div>
  );
}

function SavedConfirmation({ requestId, already }: { requestId: string; already: boolean }) {
  return (
    <div className="rounded-3xl border border-line bg-paper p-6 shadow-sm">
      <p className="text-sm font-semibold text-good">
        {already ? "Card already saved — $0 charged today" : "Card saved — $0 charged today"}
      </p>
      <h1 className="mt-2 font-display text-3xl text-navy">You are all set</h1>
      <p className="mt-3 leading-7 text-muted">
        Reference {requestId}. We will text you when a matching DPS slot opens.
      </p>
      <p className="mt-4 text-sm leading-6 text-muted">{DISCLAIMER}</p>
    </div>
  );
}
