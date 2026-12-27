import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Steps } from "@/components/Steps";
import { pageMetadata } from "@/lib/seo";
import { BRAND, DISCLAIMER, PATHS, SUPPORT_EMAIL, siteUrl } from "@/lib/site";

export const metadata = pageMetadata({
  title: "First Open Slot | Lock the Slot by Text",
  description:
    "First Open Slot is an SMS concierge for hard-to-get appointments. The live vertical is Texas DPS road tests and first-time licenses. $39 only after the appointment is confirmed.",
  path: "/",
});

export default function HomePage() {
  const url = siteUrl();
  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              name: BRAND,
              url,
              description: DISCLAIMER,
            },
            {
              "@type": "Organization",
              name: BRAND,
              url,
              email: SUPPORT_EMAIL,
            },
            {
              "@type": "Service",
              name: "Lock-the-slot SMS appointment concierge",
              provider: { "@type": "Organization", name: BRAND, url },
              description:
                "Independent concierge that watches for appointment cancellations, texts the customer, and books the slot in the customer’s name.",
            },
          ],
        }}
      />

      <section className="mx-auto max-w-6xl px-4 py-12 lg:py-16">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">Lock the slot, by text</p>
        <h1 className="mt-4 max-w-3xl font-display text-4xl leading-tight text-navy md:text-6xl">
          Hard-to-get appointments, booked in your name.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
          First Open Slot watches for cancellations, texts you when a matching opening appears, and
          locks the appointment only after you relay the one-time verification code. The live
          service today is Texas DPS road tests and first-time driver licenses.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href={PATHS.book}
            className="inline-flex h-12 items-center rounded-full bg-navy px-6 font-semibold text-paper no-underline"
          >
            Book My DPS Slot
          </Link>
          <Link
            href={PATHS.texas}
            className="inline-flex h-12 items-center rounded-full border border-line bg-paper px-6 font-semibold text-navy no-underline"
          >
            Texas DPS appointments
          </Link>
        </div>
        <p className="mt-5 max-w-2xl text-sm leading-6 text-muted">{DISCLAIMER}</p>
      </section>

      <section className="border-y border-line bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="font-display text-3xl text-navy">How lock the slot works</h2>
          <p className="mt-3 max-w-2xl leading-7 text-muted">
            We communicate by SMS. You pay $39 only after the appointment is confirmed.
          </p>
          <div className="mt-6">
            <Steps />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-12 lg:grid-cols-2">
        <article className="rounded-3xl border border-line bg-paper p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">Live now</p>
          <h2 className="mt-2 font-display text-3xl text-navy">Texas DPS road tests and first-time licenses</h2>
          <p className="mt-3 leading-7 text-muted">
            Road tests, first-time licenses, teen permits, and out-of-state transfers often sit weeks
            out. Pick offices and dates, and we text you when a cancellation matches.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={PATHS.book} className="inline-flex h-11 items-center rounded-full bg-navy px-5 font-semibold text-paper no-underline">
              Book My DPS Slot
            </Link>
            <Link href={PATHS.roadTest} className="inline-flex h-11 items-center rounded-full border border-line px-5 font-semibold text-navy no-underline">
              Road tests
            </Link>
            <Link href={PATHS.firstTime} className="inline-flex h-11 items-center rounded-full border border-line px-5 font-semibold text-navy no-underline">
              First-time licenses
            </Link>
          </div>
        </article>
        <article className="rounded-3xl border border-dashed border-line bg-cream p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">Coming soon</p>
          <h2 className="mt-2 font-display text-3xl text-navy">Request a vertical</h2>
          <p className="mt-3 leading-7 text-muted">
            First Open Slot is built to add other states and other hard-to-get appointment niches.
            Those services are not live yet. If you need a vertical we do not offer, tell us what
            you are trying to book.
          </p>
          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=Request%20a%20vertical`}
            className="mt-5 inline-flex h-11 items-center rounded-full border border-line bg-paper px-5 font-semibold text-navy no-underline"
          >
            Email {SUPPORT_EMAIL}
          </a>
        </article>
      </section>
    </main>
  );
}
