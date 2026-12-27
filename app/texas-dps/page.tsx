import Link from "next/link";
import { FaqList } from "@/components/FaqList";
import { IntakeForm } from "@/components/IntakeForm";
import { JsonLd } from "@/components/JsonLd";
import { Steps } from "@/components/Steps";
import { HOME_FAQS } from "@/lib/content";
import { metros, WAIT_DISCLAIMER } from "@/lib/locations";
import { pageMetadata } from "@/lib/seo";
import { BRAND, DISCLAIMER, siteUrl } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Texas DPS Appointments | Road Tests and First-Time Licenses",
  description:
    "Lock a sooner Texas DPS appointment by SMS. First Open Slot watches cancellations for road tests, first-time licenses, teen permits, and transfers. $39 only after confirmation.",
  path: "/texas-dps",
});

export default function TexasDpsHubPage() {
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
              "@type": "Service",
              name: "Texas DPS appointment concierge",
              provider: { "@type": "Organization", name: BRAND, url },
              areaServed: "Texas",
              offers: { "@type": "Offer", price: "39.00", priceCurrency: "USD" },
              description:
                "Independent SMS concierge that watches Texas DPS appointment cancellations and books a confirmed slot in the customer’s name.",
            },
            {
              "@type": "FAQPage",
              mainEntity: HOME_FAQS.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: { "@type": "Answer", text: faq.answer },
              })),
            },
          ],
        }}
      />

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[1.1fr_0.9fr] lg:py-16">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">Texas DPS appointments, by text</p>
          <h1 className="mt-4 max-w-xl font-display text-4xl leading-tight text-navy md:text-6xl">
            We watch for the cancellation. You get the slot.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-muted">
            Road tests, first-time licenses, teen permits, and out-of-state transfers often sit weeks
            out. First Open Slot monitors the offices you choose and texts you when a matching
            appointment opens. We book it in your name after you relay the DPS one-time code.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/texas-dps/book"
              className="inline-flex h-12 items-center rounded-full bg-navy px-6 font-semibold text-paper no-underline"
            >
              Book My DPS Slot
            </Link>
            <Link
              href="/texas-dps/guides/how-to-get-a-faster-texas-dps-appointment"
              className="inline-flex h-12 items-center rounded-full border border-line bg-paper px-6 font-semibold text-navy no-underline"
            >
              How faster appointments work
            </Link>
          </div>
          <p className="mt-5 max-w-xl text-sm leading-6 text-muted">{DISCLAIMER}</p>
          <dl className="mt-8 grid max-w-xl grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl border border-line bg-paper px-3 py-4">
              <dt className="text-xs uppercase tracking-wide text-muted">Fee</dt>
              <dd className="mt-1 font-display text-2xl text-navy">$39</dd>
            </div>
            <div className="rounded-2xl border border-line bg-paper px-3 py-4">
              <dt className="text-xs uppercase tracking-wide text-muted">When you pay</dt>
              <dd className="mt-1 font-display text-2xl text-navy">On confirm</dd>
            </div>
            <div className="rounded-2xl border border-line bg-paper px-3 py-4">
              <dt className="text-xs uppercase tracking-wide text-muted">Updates</dt>
              <dd className="mt-1 font-display text-2xl text-navy">SMS</dd>
            </div>
          </dl>
        </div>
        <IntakeForm />
      </section>

      <section className="border-y border-line bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="font-display text-3xl text-navy">Typical wait ranges by metro</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted">{WAIT_DISCLAIMER}</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {metros.map((metro) => (
              <Link
                key={metro.slug}
                href={`/texas-dps/locations/${metro.slug}`}
                className="rounded-2xl border border-line bg-cream p-5 no-underline"
              >
                <p className="font-display text-2xl text-navy">{metro.name}</p>
                <p className="mt-2 text-sm font-semibold text-gold">{metro.waitRange}</p>
                <p className="mt-2 text-sm leading-6 text-muted">{metro.waitNote}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="font-display text-3xl text-navy">Four steps, all by text</h2>
        <p className="mt-3 max-w-2xl leading-7 text-muted">
          We communicate by SMS. Keep your phone nearby after you submit a request.
        </p>
        <div className="mt-6">
          <Steps />
        </div>
      </section>

      <section className="bg-navy text-paper">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl">$39, only when the appointment is confirmed</h2>
            <p className="mt-4 leading-7 text-paper/80">
              Submit the form at no charge. If we lock a slot in your name, the flat concierge fee is
              $39. DPS application and testing fees are separate and paid to DPS.
            </p>
          </div>
          <ul className="space-y-3 text-paper/90">
            <li>Appointment booked in your name, not held in ours.</li>
            <li>No Social Security digits on the public form.</li>
            <li>Independent concierge. Not a Texas DPS website.</li>
            <li>Texts for booking updates and the one-time code relay.</li>
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl text-navy">Questions people ask first</h2>
          <Link href="/disclaimer" className="text-sm font-semibold text-navy">
            Read the disclaimer
          </Link>
        </div>
        <div className="mt-6">
          <FaqList faqs={HOME_FAQS} />
        </div>
      </section>
    </main>
  );
}
