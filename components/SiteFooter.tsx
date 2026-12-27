import Link from "next/link";
import { Disclaimer } from "@/components/Disclaimer";
import { BRAND, SUPPORT_EMAIL } from "@/lib/site";
import { metros } from "@/lib/locations";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-navy text-paper">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-2xl">{BRAND}</p>
          <p className="mt-3 max-w-md text-sm leading-6 text-paper/80">
            SMS concierge for hard-to-get appointments. Live now for Texas DPS road tests and
            first-time licenses. $39 only after your appointment is confirmed.
          </p>
          <div className="mt-4 text-paper/80">
            <Disclaimer tone="onDark" />
          </div>
          <p className="mt-3 text-sm">
            <a href={`mailto:${SUPPORT_EMAIL}`} className="text-paper/90">
              {SUPPORT_EMAIL}
            </a>
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-gold-soft">Metros</p>
          <ul className="mt-3 space-y-2 text-sm">
            {metros.map((metro) => (
              <li key={metro.slug}>
                <Link href={`/texas-dps/locations/${metro.slug}`} className="text-paper/85 no-underline hover:text-white">
                  {metro.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-gold-soft">Company</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/texas-dps/road-test" className="text-paper/85 no-underline">
                Road tests
              </Link>
            </li>
            <li>
              <Link href="/texas-dps/first-time-license" className="text-paper/85 no-underline">
                First licenses
              </Link>
            </li>
            <li>
              <Link href="/texas-dps/guides" className="text-paper/85 no-underline">
                Guides
              </Link>
            </li>
            <li>
              <Link href="/texas-dps/guides/how-to-get-a-faster-texas-dps-appointment" className="text-paper/85 no-underline">
                Faster appointments
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="text-paper/85 no-underline">
                Privacy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-paper/85 no-underline">
                Terms
              </Link>
            </li>
            <li>
              <Link href="/disclaimer" className="text-paper/85 no-underline">
                Disclaimer
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
