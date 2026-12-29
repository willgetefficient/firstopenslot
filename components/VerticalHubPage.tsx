import Link from "next/link";
import { FaqList } from "@/components/FaqList";
import { GlobalEntryIntakeForm } from "@/components/GlobalEntryIntakeForm";
import { IntakeForm } from "@/components/IntakeForm";
import { JsonLd } from "@/components/JsonLd";
import { Steps } from "@/components/Steps";
import { BRAND, siteUrl } from "@/lib/site";
import { getVertical, type VerticalId } from "@/lib/verticals";

export function VerticalHubPage({ verticalId }: { verticalId: VerticalId }) {
  const vertical = getVertical(verticalId);
  const url = siteUrl();
  const alerts = vertical.alertModel;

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
              description: vertical.disclaimer,
            },
            {
              "@type": "Service",
              name: alerts
                ? `${vertical.name} interview alerts`
                : `${vertical.name} appointment concierge`,
              provider: { "@type": "Organization", name: BRAND, url },
              offers: {
                "@type": "Offer",
                price: `${vertical.feeDollars}.00`,
                priceCurrency: "USD",
              },
              description: vertical.hubDescription,
            },
            {
              "@type": "FAQPage",
              mainEntity: vertical.faqs.map((faq) => ({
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
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">{vertical.hubEyebrow}</p>
          <h1 className="mt-4 max-w-xl font-display text-4xl leading-tight text-navy md:text-6xl">
            {vertical.hubHeadline}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-muted">{vertical.hubBody}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={vertical.bookPath}
              className="inline-flex h-12 items-center rounded-full bg-navy px-6 font-semibold text-paper no-underline"
            >
              {vertical.bookHeadline}
            </Link>
            <Link
              href={`${vertical.path}/${vertical.seoPages[0]?.slug ?? ""}`}
              className="inline-flex h-12 items-center rounded-full border border-line bg-paper px-6 font-semibold text-navy no-underline"
            >
              Local appointment pages
            </Link>
          </div>
          <p className="mt-5 max-w-xl text-sm leading-6 text-muted">{vertical.disclaimer}</p>
          <dl className="mt-8 grid max-w-xl grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl border border-line bg-paper px-3 py-4">
              <dt className="text-xs uppercase tracking-wide text-muted">Fee</dt>
              <dd className="mt-1 font-display text-2xl text-navy">${vertical.feeDollars}</dd>
            </div>
            <div className="rounded-2xl border border-line bg-paper px-3 py-4">
              <dt className="text-xs uppercase tracking-wide text-muted">When you pay</dt>
              <dd className="mt-1 font-display text-2xl text-navy">{vertical.payWhenLabel}</dd>
            </div>
            <div className="rounded-2xl border border-line bg-paper px-3 py-4">
              <dt className="text-xs uppercase tracking-wide text-muted">Updates</dt>
              <dd className="mt-1 font-display text-2xl text-navy">SMS</dd>
            </div>
          </dl>
        </div>
        {alerts ? <GlobalEntryIntakeForm /> : <IntakeForm vertical={vertical.id} />}
      </section>

      <section className="border-y border-line bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="font-display text-3xl text-navy">High-wait locations we watch</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted">
            Wait labels are typical estimates, not live government data. A sooner opening depends on
            cancellations and on your ability to {alerts ? "book the slot we text you" : "accept the slot we text you"}.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {vertical.seoPages.map((page) => (
              <Link
                key={page.slug}
                href={`${vertical.path}/${page.slug}`}
                className="rounded-2xl border border-line bg-cream p-5 no-underline"
              >
                <p className="font-display text-2xl text-navy">{page.name}</p>
                <p className="mt-2 text-sm font-semibold text-gold">{page.waitLabel}</p>
                <p className="mt-2 text-sm leading-6 text-muted">{page.summary}</p>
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
          <Steps variant={alerts ? "alerts" : "concierge"} />
        </div>
      </section>

      <section className="bg-navy text-paper">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl">
              {alerts ? "$29 upfront for 90 days of interview alerts" : "$39, only when the appointment is confirmed"}
            </h2>
            <p className="mt-4 leading-7 text-paper/80">
              {alerts
                ? "Pay the $29 alert fee through Stripe Checkout. It covers 90 days of texts or until you book, whichever comes first. If no matching slot appears in 90 days, the fee is refunded in full. Government application fees are separate."
                : "Submit the form at no charge. If we lock a slot in your name, the flat concierge fee is $39. Government application and testing fees are separate."}
            </p>
          </div>
          <ul className="space-y-3 text-paper/90">
            {alerts ? (
              <>
                <li>You book the interview yourself in your own Trusted Traveler account.</li>
                <li>We never collect Login.gov or TTP credentials.</li>
                <li>Independent alert service. Not a {vertical.agency} website.</li>
                <li>Texts include a direct link when a matching interview opens.</li>
              </>
            ) : (
              <>
                <li>Appointment booked in your name, not held in ours.</li>
                <li>No Social Security digits on the public form.</li>
                <li>Independent concierge. Not a {vertical.agency} website.</li>
                <li>Texts for booking updates and the verification-code relay.</li>
              </>
            )}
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
          <FaqList faqs={vertical.faqs} />
        </div>
      </section>
    </main>
  );
}
