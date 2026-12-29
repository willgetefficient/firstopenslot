import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Steps } from "@/components/Steps";
import { pageMetadata } from "@/lib/seo";
import { BRAND, DISCLAIMER, PATHS, SUPPORT_EMAIL, siteUrl } from "@/lib/site";
import { VERTICALS } from "@/lib/verticals";

export const metadata = pageMetadata({
  title: "First Open Slot | Lock the Slot by Text",
  description:
    "First Open Slot is an SMS service for hard-to-get appointments, including Texas DPS, Global Entry, Florida DHSMV, and New Jersey MVC. Texas, Florida, and New Jersey charge $39 only after confirmation. Global Entry and NEXUS use a $29 alert fee.",
  path: "/",
});

const HOME_VERTICALS = [
  VERTICALS["texas-dps"],
  VERTICALS["global-entry"],
  VERTICALS["florida-dhsmv"],
  VERTICALS["new-jersey-mvc"],
];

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
                "Independent service that watches for appointment cancellations and texts the customer. Texas DPS, Florida DHSMV, and New Jersey MVC bookings are locked in the customer’s name. Global Entry and NEXUS customers book the interview themselves.",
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
          First Open Slot watches for cancellations and texts you when a matching opening appears.
          Texas DPS, Florida DHSMV, and New Jersey MVC appointments are locked after you relay the
          one-time verification code. Global Entry and NEXUS customers book the interview themselves
          in their own Trusted Traveler account.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href={PATHS.book}
            className="inline-flex h-12 items-center rounded-full bg-navy px-6 font-semibold text-paper no-underline"
          >
            Book My DPS Slot
          </Link>
          <Link
            href={PATHS.globalEntryBook}
            className="inline-flex h-12 items-center rounded-full border border-line bg-paper px-6 font-semibold text-navy no-underline"
          >
            Global Entry interviews
          </Link>
        </div>
        <p className="mt-5 max-w-2xl text-sm leading-6 text-muted">{DISCLAIMER}</p>
      </section>

      <section className="border-y border-line bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="font-display text-3xl text-navy">How lock the slot works</h2>
          <p className="mt-3 max-w-2xl leading-7 text-muted">
            We communicate by SMS. Texas DPS, Florida DHSMV, and New Jersey MVC charge $39 only after
            confirmation. Global Entry and NEXUS use a $29 upfront alert fee.
          </p>
          <div className="mt-6">
            <Steps />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="font-display text-3xl text-navy">Live appointment services</h2>
        <p className="mt-3 max-w-2xl leading-7 text-muted">
          Texas DPS, Florida DHSMV, and New Jersey MVC stay on the $39 pay-when-booked concierge
          model. Global Entry and NEXUS use $29 interview alerts. We never hoard or resell slots.
        </p>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {HOME_VERTICALS.map((vertical) => (
            <article key={vertical.id} className="rounded-3xl border border-line bg-paper p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">Live now</p>
              <h3 className="mt-2 font-display text-3xl text-navy">{vertical.name}</h3>
              <p className="mt-3 leading-7 text-muted">{vertical.hubBody}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={vertical.bookPath}
                  className="inline-flex h-11 items-center rounded-full bg-navy px-5 font-semibold text-paper no-underline"
                >
                  {vertical.bookHeadline}
                </Link>
                <Link
                  href={vertical.path}
                  className="inline-flex h-11 items-center rounded-full border border-line px-5 font-semibold text-navy no-underline"
                >
                  {vertical.shortName} details
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
