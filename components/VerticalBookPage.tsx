import { Suspense } from "react";
import { GlobalEntryIntakeForm } from "@/components/GlobalEntryIntakeForm";
import { IntakeForm } from "@/components/IntakeForm";
import { Steps } from "@/components/Steps";
import { getVertical, type VerticalId } from "@/lib/verticals";

async function BookForm({
  verticalId,
  searchParams,
}: {
  verticalId: VerticalId;
  searchParams: Promise<{ metro?: string; office?: string; status?: string }>;
}) {
  const params = await searchParams;
  if (verticalId === "global-entry") {
    return (
      <GlobalEntryIntakeForm
        initialOffice={params.office ?? params.metro ?? ""}
        paid={params.status === "paid"}
        canceled={params.status === "canceled"}
      />
    );
  }
  return (
    <IntakeForm
      vertical={verticalId}
      initialMetro={params.metro ?? ""}
      initialOffice={params.office ?? ""}
    />
  );
}

export function VerticalBookPage({
  verticalId,
  searchParams,
}: {
  verticalId: VerticalId;
  searchParams: Promise<{ metro?: string; office?: string; status?: string }>;
}) {
  const vertical = getVertical(verticalId);
  const alerts = vertical.alertModel;
  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="order-2 lg:order-1">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">
          {alerts ? "Interview alerts" : "SMS booking"}
        </p>
        <h1 className="mt-3 font-display text-4xl text-navy">{vertical.bookHeadline}</h1>
        <p className="mt-4 leading-7 text-muted">{vertical.bookBody}</p>
        <div className="mt-6">
          <Steps stacked variant={alerts ? "alerts" : "concierge"} />
        </div>
        <p className="mt-6 text-sm leading-6 text-muted">{vertical.disclaimer}</p>
      </div>
      <div className="order-1 lg:order-2">
        <Suspense fallback={<div className="rounded-3xl border border-line bg-paper p-6">Loading the form…</div>}>
          <BookForm verticalId={verticalId} searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
