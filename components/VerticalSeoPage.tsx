import Link from "next/link";
import { notFound } from "next/navigation";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import { siteUrl } from "@/lib/site";
import { getVertical, getVerticalSeoPage, type VerticalId } from "@/lib/verticals";

export function VerticalSeoPage({ verticalId, slug }: { verticalId: VerticalId; slug: string }) {
  const vertical = getVertical(verticalId);
  const page = getVerticalSeoPage(verticalId, slug);
  if (!page) notFound();

  const url = siteUrl();
  const path = `${vertical.path}/${page.slug}`;
  const bookHref = `${vertical.bookPath}?metro=${page.metroSlug}&office=${page.officeSlug}`;
  const nearby = vertical.seoPages.filter((item) => item.slug !== page.slug).slice(0, 6);

  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: url },
                { "@type": "ListItem", position: 2, name: vertical.name, item: `${url}${vertical.path}` },
                { "@type": "ListItem", position: 3, name: page.name, item: `${url}${path}` },
              ],
            },
            {
              "@type": "FAQPage",
              mainEntity: page.faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: { "@type": "Answer", text: faq.answer },
              })),
            },
            {
              "@type": "Service",
              name: vertical.alertModel
                ? `${page.name} ${vertical.name} interview alerts`
                : `${page.name} ${vertical.name} appointment concierge`,
              areaServed: page.name,
              provider: { "@type": "Organization", name: "First Open Slot" },
              offers: {
                "@type": "Offer",
                price: `${vertical.feeDollars}.00`,
                priceCurrency: "USD",
              },
              description: page.description,
            },
          ],
        }}
      />
      <p className="text-sm text-muted">
        <Link href={vertical.path}>{vertical.name}</Link> / {page.name}
      </p>
      <p className="mt-3 text-sm font-semibold uppercase tracking-[0.16em] text-gold">{page.eyebrow}</p>
      <h1 className="mt-3 font-display text-4xl text-navy md:text-5xl">{page.title}</h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-muted">{page.summary}</p>
      <p className="mt-4 max-w-3xl leading-7 text-ink">{page.localAngle}</p>
      {vertical.alertModel ? (
        <p className="mt-4 max-w-3xl leading-7 text-muted">
          The $29 alert fee covers 90 days of texts or until you book, whichever comes first. If no
          matching slot appears in 90 days, the fee is refunded in full. A conditionally approved
          application is required. NEXUS applicants should also note the April 1, 2027 CBSA two-year
          interview deadline where it applies.
        </p>
      ) : null}
      <div className="mt-6 rounded-2xl border border-line bg-paper p-5">
        <p className="text-sm font-semibold text-gold">Typical estimated wait</p>
        <p className="mt-1 font-display text-3xl text-navy">{page.waitLabel}</p>
        <p className="mt-2 text-sm leading-6 text-muted">
          This is a typical estimate, not live government data. A sooner opening depends on
          cancellations.
        </p>
      </div>
      <div className="mt-6">
        <Link href={bookHref} className="inline-flex h-12 items-center rounded-full bg-navy px-6 font-semibold text-paper no-underline">
          Watch {page.name} openings
        </Link>
      </div>

      <h2 className="mt-12 font-display text-3xl text-navy">Tips before you go</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 leading-7 text-muted">
        {page.tips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>

      <h2 className="mt-12 font-display text-3xl text-navy">{page.name} questions</h2>
      <div className="mt-4">
        <FaqList faqs={page.faqs} />
      </div>

      <p className="mt-8 text-sm leading-6 text-muted">{vertical.disclaimer}</p>

      {nearby.length > 0 ? (
        <div className="mt-10">
          <h2 className="font-display text-3xl text-navy">Nearby locations</h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {nearby.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`${vertical.path}/${item.slug}`}
                  className="rounded-full border border-line bg-paper px-4 py-2 text-sm text-navy no-underline"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </main>
  );
}
