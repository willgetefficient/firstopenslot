import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { metros, offices, WAIT_DISCLAIMER } from "@/lib/locations";
import { pageMetadata } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Texas DPS Office and Metro Appointment Pages",
  description:
    "Find Texas DPS appointment help by metro and office, including Dallas, Houston, Austin, San Antonio, Fort Worth, and nearby Mega Centers.",
  path: "/texas-dps/locations",
});

export default function LocationsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: siteUrl() },
            { "@type": "ListItem", position: 2, name: "Locations", item: `${siteUrl()}/texas-dps/locations` },
          ],
        }}
      />
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">Texas locations</p>
      <h1 className="mt-3 font-display text-4xl text-navy">Metro and DPS office guides</h1>
      <p className="mt-4 max-w-3xl leading-7 text-muted">
        Each page covers typical wait context, office addresses, documents, and a booking link with
        that metro already selected. {WAIT_DISCLAIMER}
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {metros.map((metro) => (
          <Link key={metro.slug} href={`/texas-dps/locations/${metro.slug}`} className="rounded-2xl border border-line bg-paper p-5 no-underline">
            <h2 className="font-display text-2xl text-navy">{metro.name}</h2>
            <p className="mt-2 text-sm font-semibold text-gold">{metro.waitRange}</p>
            <p className="mt-2 text-sm leading-6 text-muted">{metro.summary}</p>
          </Link>
        ))}
      </div>
      <h2 className="mt-12 font-display text-3xl text-navy">High-wait offices</h2>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {offices.map((office) => (
          <li key={office.slug}>
            <Link href={`/texas-dps/locations/${office.slug}`} className="text-navy">
              {office.name}
            </Link>
            <span className="text-muted"> · {office.city}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
