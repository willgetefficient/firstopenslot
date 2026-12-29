import { Suspense } from "react";
import { IntakeForm } from "@/components/IntakeForm";
import { Steps } from "@/components/Steps";
import { pageMetadata } from "@/lib/seo";
import { DISCLAIMER } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Book a Texas DPS Appointment by Text",
  description:
    "Submit a First Open Slot request for a Texas DPS road test, first license, teen permit, or out-of-state transfer. We text you when a slot opens. $39 only after confirmation.",
  path: "/texas-dps/book",
});

async function BookForm({
  searchParams,
}: {
  searchParams: Promise<{ metro?: string; office?: string }>;
}) {
  const params = await searchParams;
  return <IntakeForm initialMetro={params.metro ?? ""} initialOffice={params.office ?? ""} />;
}

export default function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ metro?: string; office?: string }>;
}) {
  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="order-2 lg:order-1">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">SMS booking</p>
        <h1 className="mt-3 font-display text-4xl text-navy">Book My DPS Slot</h1>
        <p className="mt-4 leading-7 text-muted">
          We communicate by text. Pick offices and dates, and we will SMS you when a cancellation
          matches. Reply with the DPS one-time verification code so we can lock the appointment in
          your name.
        </p>
        <div className="mt-6">
          <Steps stacked />
        </div>
        <p className="mt-6 text-sm leading-6 text-muted">{DISCLAIMER}</p>
      </div>
      <div className="order-1 lg:order-2">
        <Suspense fallback={<div className="rounded-3xl border border-line bg-paper p-6">Loading the form…</div>}>
          <BookForm searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
