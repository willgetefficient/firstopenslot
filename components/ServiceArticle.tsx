import Link from "next/link";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import type { ServicePage } from "@/lib/content";
import { PATHS, siteUrl } from "@/lib/site";

export function ServiceArticle({ service, path }: { service: ServicePage; path: string }) {
  const url = siteUrl();
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Service",
              name: service.title,
              description: service.summary,
              provider: { "@type": "Organization", name: "First Open Slot", url },
              areaServed: "Texas",
              offers: { "@type": "Offer", price: "39.00", priceCurrency: "USD" },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: url },
                { "@type": "ListItem", position: 2, name: "Texas DPS", item: `${url}${PATHS.texas}` },
                { "@type": "ListItem", position: 3, name: service.title, item: `${url}${path}` },
              ],
            },
            {
              "@type": "FAQPage",
              mainEntity: service.faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: { "@type": "Answer", text: faq.answer },
              })),
            },
          ],
        }}
      />
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">{service.eyebrow}</p>
      <h1 className="mt-3 font-display text-4xl text-navy">{service.title}</h1>
      <p className="mt-4 text-lg leading-8 text-muted">{service.summary}</p>
      <Link
        href={PATHS.book}
        className="mt-6 inline-flex h-12 items-center rounded-full bg-navy px-6 font-semibold text-paper no-underline"
      >
        Book My DPS Slot
      </Link>
      {service.sections.map((section) => (
        <section key={section.heading} className="mt-10">
          <h2 className="font-display text-3xl text-navy">{section.heading}</h2>
          {section.body.map((paragraph) => (
            <p key={paragraph} className="mt-3 leading-7 text-muted">
              {paragraph}
            </p>
          ))}
        </section>
      ))}
      <section className="mt-10">
        <h2 className="font-display text-3xl text-navy">Questions</h2>
        <div className="mt-4">
          <FaqList faqs={service.faqs} />
        </div>
      </section>
      <p className="mt-8 text-sm leading-6 text-muted">
        Related:{" "}
        {service.related.map((item, index) => (
          <span key={item.href}>
            {index > 0 ? " · " : ""}
            <Link href={item.href}>{item.label}</Link>
          </span>
        ))}
      </p>
    </main>
  );
}
