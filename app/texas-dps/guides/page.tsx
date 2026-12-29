import Link from "next/link";
import { guides } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Texas DPS Appointment Guides",
  description:
    "Answer-first Texas DPS guides for same-day cancellations, Mega Center walk-ins, road-test documents, teen tests, first adult licenses, and out-of-state transfers.",
  path: "/texas-dps/guides",
});

export default function GuidesIndexPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">Texas DPS guides</p>
      <h1 className="mt-3 font-display text-4xl text-navy">Answer-first appointment guides</h1>
      <p className="mt-4 max-w-3xl leading-7 text-muted">
        Each guide opens with a short direct answer, then the documents, office rules, and next step.
        First Open Slot is an independent SMS concierge. We are not Texas DPS, and we do not hoard or
        resell appointment slots.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/texas-dps/book"
          className="inline-flex h-11 items-center rounded-full bg-navy px-5 font-semibold text-paper no-underline"
        >
          Book My DPS Slot
        </Link>
        <Link
          href="/texas-dps/locations"
          className="inline-flex h-11 items-center rounded-full border border-line bg-paper px-5 font-semibold text-navy no-underline"
        >
          Metro and office pages
        </Link>
      </div>
      <div className="mt-8 grid gap-4">
        {guides.map((guide) => (
          <Link key={guide.slug} href={`/texas-dps/guides/${guide.slug}`} className="rounded-2xl border border-line bg-paper p-6 no-underline">
            <h2 className="font-display text-2xl text-navy">{guide.title}</h2>
            <p className="mt-3 leading-7 text-muted">{guide.quickAnswer}</p>
          </Link>
        ))}
      </div>
      <p className="mt-8 text-sm leading-6 text-muted">
        Popular offices:{" "}
        <Link href="/texas-dps/locations/dallas">Dallas</Link>
        {" · "}
        <Link href="/texas-dps/locations/houston">Houston</Link>
        {" · "}
        <Link href="/texas-dps/locations/austin">Austin</Link>
        {" · "}
        <Link href="/texas-dps/locations/pflugerville-mega-center">Pflugerville Mega Center</Link>
        {" · "}
        <Link href="/texas-dps/locations/leon-valley">Leon Valley Mega Center</Link>
        {" · "}
        <Link href="/texas-dps/locations/fort-worth-mega-center">Fort Worth Mega Center</Link>
      </p>
    </main>
  );
}
