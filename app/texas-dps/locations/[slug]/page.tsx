import Link from "next/link";
import { notFound } from "next/navigation";
import { FaqList } from "@/components/FaqList";
import { JsonLd } from "@/components/JsonLd";
import {
  allLocationSlugs,
  EL_PASO_OFFICES,
  getLocation,
  getMetro,
  getOffice,
  officesForMetro,
  WAIT_DISCLAIMER,
} from "@/lib/locations";
import { pageMetadata } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

export function generateStaticParams() {
  return allLocationSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const location = getLocation(slug);
  if (!location) return {};
  if (location.kind === "metro") {
    return pageMetadata({
      title: `${location.metro.name} Texas DPS Appointments`,
      description: `${location.metro.summary} Typical estimated wait: ${location.metro.waitRange}. Independent SMS concierge, $39 only after confirmation.`,
      path: `/texas-dps/locations/${slug}`,
    });
  }
  return pageMetadata({
    title: `${location.office.name} Appointments`,
    description: `${location.office.summary} ${location.office.address}. Independent concierge, not Texas DPS.`,
    path: `/texas-dps/locations/${slug}`,
  });
}

export default async function LocationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const location = getLocation(slug);
  if (!location) notFound();

  const url = siteUrl();
  const path = `/texas-dps/locations/${slug}`;

  if (location.kind === "metro") {
    const metro = location.metro;
    const metroOffices = officesForMetro(metro.slug);
    const bookHref = `/texas-dps/book?metro=${metro.slug}${metroOffices[0] ? `&office=${metroOffices[0].slug}` : ""}`;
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
                  { "@type": "ListItem", position: 2, name: "Locations", item: `${url}/texas-dps/locations` },
                  { "@type": "ListItem", position: 3, name: metro.name, item: `${url}${path}` },
                ],
              },
              {
                "@type": "FAQPage",
                mainEntity: metro.faqs.map((faq) => ({
                  "@type": "Question",
                  name: faq.question,
                  acceptedAnswer: { "@type": "Answer", text: faq.answer },
                })),
              },
              {
                "@type": "Service",
                name: `${metro.name} Texas DPS appointment concierge`,
                areaServed: metro.name,
                provider: { "@type": "Organization", name: "First Open Slot" },
              },
            ],
          }}
        />
        <p className="text-sm text-muted">
          <Link href="/texas-dps/locations">Locations</Link> / {metro.name}
        </p>
        <h1 className="mt-3 font-display text-4xl text-navy md:text-5xl">{metro.name} DPS appointments</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-muted">{metro.summary}</p>
        <p className="mt-4 max-w-3xl leading-7 text-ink">{metro.localAngle}</p>
        <div className="mt-6 rounded-2xl border border-line bg-paper p-5">
          <p className="text-sm font-semibold text-gold">Typical estimated wait</p>
          <p className="mt-1 font-display text-3xl text-navy">{metro.waitRange}</p>
          <p className="mt-2 text-sm leading-6 text-muted">{metro.waitNote}</p>
          <p className="mt-2 text-sm leading-6 text-muted">{WAIT_DISCLAIMER}</p>
        </div>
        <div className="mt-6">
          <Link href={bookHref} className="inline-flex h-12 items-center rounded-full bg-navy px-6 font-semibold text-paper no-underline">
            Book a {metro.name} slot
          </Link>
        </div>

        <h2 className="mt-12 font-display text-3xl text-navy">Offices we watch in {metro.name}</h2>
        {metro.slug === "el-paso" ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {EL_PASO_OFFICES.map((office) => (
              <article key={office.name} className="rounded-2xl border border-line bg-paper p-5">
                <h3 className="text-xl text-navy">{office.name}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{office.address}</p>
                <p className="text-sm text-muted">{office.phone}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {metroOffices.map((office) => (
              <Link key={office.slug} href={`/texas-dps/locations/${office.slug}`} className="rounded-2xl border border-line bg-paper p-5 no-underline">
                <h3 className="font-display text-2xl text-navy">{office.name}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{office.address}</p>
                <p className="mt-2 text-sm text-gold">{office.waitLabel}</p>
              </Link>
            ))}
          </div>
        )}

        <h2 className="mt-12 font-display text-3xl text-navy">Documents to have ready</h2>
        <p className="mt-3 max-w-3xl leading-7 text-muted">
          First licenses and transfers generally need proof of identity, lawful presence, Texas
          residency, and a Social Security number at the DPS office. Road tests also need the learner
          license, an Impact Texas certificate dated within 90 days, insurance, and a qualifying
          vehicle. Confirm the current list on the official DPS site before the appointment.
        </p>

        <h2 className="mt-12 font-display text-3xl text-navy">{metro.name} questions</h2>
        <div className="mt-4">
          <FaqList faqs={metro.faqs} />
        </div>

        {metro.nearbyMetros.length > 0 ? (
          <p className="mt-8 text-sm leading-6 text-muted">
            Nearby metros:{" "}
            {metro.nearbyMetros.map((nearby, index) => {
              const item = getMetro(nearby);
              if (!item) return null;
              return (
                <span key={nearby}>
                  {index > 0 ? " · " : ""}
                  <Link href={`/texas-dps/locations/${item.slug}`}>{item.name}</Link>
                </span>
              );
            })}
          </p>
        ) : null}
      </main>
    );
  }

  const office = location.office;
  const metro = getMetro(office.metroSlug);
  const bookHref = `/texas-dps/book?metro=${office.metroSlug}&office=${office.slug}`;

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
                { "@type": "ListItem", position: 2, name: "Locations", item: `${url}/texas-dps/locations` },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: metro?.name ?? office.city,
                  item: `${url}/texas-dps/locations/${office.metroSlug}`,
                },
                { "@type": "ListItem", position: 4, name: office.name, item: `${url}${path}` },
              ],
            },
            {
              "@type": "FAQPage",
              mainEntity: office.faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: { "@type": "Answer", text: faq.answer },
              })),
            },
          ],
        }}
      />
      <p className="text-sm text-muted">
        <Link href="/texas-dps/locations">Locations</Link>
        {metro ? (
          <>
            {" "}
            / <Link href={`/texas-dps/locations/${metro.slug}`}>{metro.name}</Link>
          </>
        ) : null}{" "}
        / {office.shortName}
      </p>
      <h1 className="mt-3 font-display text-4xl text-navy md:text-5xl">{office.name}</h1>
      <p className="mt-4 max-w-3xl text-lg leading-8 text-muted">{office.summary}</p>
      <p className="mt-4 max-w-3xl leading-7">{office.localAngle}</p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-line bg-paper p-5">
          <h2 className="font-display text-2xl text-navy">Office details</h2>
          <p className="mt-3 leading-7">{office.address}</p>
          <p className="leading-7">{office.phone}</p>
          <p className="mt-2 text-sm leading-6 text-muted">{office.hours}</p>
          {office.statusNote ? <p className="mt-3 text-sm leading-6 text-navy">{office.statusNote}</p> : null}
        </div>
        <div className="rounded-2xl border border-line bg-paper p-5">
          <h2 className="font-display text-2xl text-navy">What backs up here</h2>
          <p className="mt-3 leading-7 text-muted">{office.backupNotes}</p>
          <p className="mt-3 text-sm font-semibold text-gold">{office.waitLabel}</p>
          <p className="mt-2 text-sm leading-6 text-muted">{WAIT_DISCLAIMER}</p>
        </div>
      </div>

      <div className="mt-6">
        <Link href={bookHref} className="inline-flex h-12 items-center rounded-full bg-navy px-6 font-semibold text-paper no-underline">
          Book this office
        </Link>
      </div>

      <h2 className="mt-12 font-display text-3xl text-navy">Tips before you go</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 leading-7 text-muted">
        {office.tips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>

      <h2 className="mt-12 font-display text-3xl text-navy">Documents</h2>
      <p className="mt-3 max-w-3xl leading-7 text-muted">
        Bring the DPS documents for your service. Road tests need the learner license, a current
        Impact Texas certificate, insurance, and a vehicle with registration and two plates. First
        licenses and transfers need identity, residency, and lawful-presence proofs. We do not
        collect those documents on the public form.
      </p>

      <h2 className="mt-12 font-display text-3xl text-navy">{office.shortName} questions</h2>
      <div className="mt-4">
        <FaqList faqs={office.faqs} />
      </div>

      <h2 className="mt-12 font-display text-3xl text-navy">Nearby offices</h2>
      <ul className="mt-4 flex flex-wrap gap-3">
        {office.nearby.map((nearby) => {
          const nearbyOffice = getOffice(nearby);
          const nearbyMetro = getMetro(nearby);
          const href = nearbyOffice ? `/texas-dps/locations/${nearbyOffice.slug}` : nearbyMetro ? `/texas-dps/locations/${nearbyMetro.slug}` : null;
          const label = nearbyOffice?.shortName ?? nearbyMetro?.name;
          if (!href || !label) return null;
          return (
            <li key={nearby}>
              <Link href={href} className="rounded-full border border-line bg-paper px-4 py-2 text-sm text-navy no-underline">
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
