import Link from "next/link";
import { notFound } from "next/navigation";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import { getGuide, guides } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  return pageMetadata({
    title: guide.metaTitle,
    description: guide.metaDescription,
    path: `/texas-dps/guides/${slug}`,
    type: "article",
  });
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();
  const url = siteUrl();

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: url },
                { "@type": "ListItem", position: 2, name: "Guides", item: `${url}/texas-dps/guides` },
                { "@type": "ListItem", position: 3, name: guide.title, item: `${url}/texas-dps/guides/${slug}` },
              ],
            },
            {
              "@type": "Article",
              headline: guide.title,
              description: guide.metaDescription,
              inLanguage: "en-US",
              mainEntityOfPage: `${url}/texas-dps/guides/${slug}`,
              author: { "@type": "Organization", name: "First Open Slot", url },
              publisher: { "@type": "Organization", name: "First Open Slot", url },
            },
            {
              "@type": "FAQPage",
              mainEntity: guide.faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: { "@type": "Answer", text: faq.answer },
              })),
            },
          ],
        }}
      />
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">Guide</p>
      <h1 className="mt-3 font-display text-4xl text-navy">{guide.title}</h1>
      <aside className="mt-6 rounded-2xl border border-gold/30 bg-gold-soft/60 p-5">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">Quick Answer</p>
        <p className="mt-2 text-lg leading-8 text-navy">{guide.quickAnswer}</p>
      </aside>
      <p className="mt-4 text-lg leading-8 text-muted">{guide.summary}</p>
      {guide.sections.map((section) => (
        <section key={section.heading} className="mt-10">
          <h2 className="font-display text-3xl text-navy">{section.heading}</h2>
          {section.body.map((paragraph) => (
            <p key={paragraph} className="mt-3 leading-7 text-muted">
              {paragraph}
            </p>
          ))}
          {section.bullets ? (
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-muted">
              {section.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}
      <section className="mt-10">
        <h2 className="font-display text-3xl text-navy">Questions</h2>
        <div className="mt-4">
          <FaqList faqs={guide.faqs} />
        </div>
      </section>
      <p className="mt-8 text-sm leading-6 text-muted">
        Related:{" "}
        {guide.related.map((item, index) => (
          <span key={item.href}>
            {index > 0 ? " · " : ""}
            <Link href={item.href}>{item.label}</Link>
          </span>
        ))}
      </p>
    </main>
  );
}
