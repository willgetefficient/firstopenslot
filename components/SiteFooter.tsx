import Link from "next/link";
import { Disclaimer } from "@/components/Disclaimer";
import { BRAND, PATHS, SUPPORT_EMAIL } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-navy text-paper">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-2xl">{BRAND}</p>
          <p className="mt-3 max-w-md text-sm leading-6 text-paper/80">
            SMS alerts and booking help for hard-to-get appointments. Live for Texas DPS, Global Entry
            and NEXUS, Florida DHSMV, and New Jersey MVC. Texas, Florida, and New Jersey charge $39
            after confirmation. Global Entry and NEXUS alerts are $29 upfront.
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
          <p className="text-sm font-semibold uppercase tracking-wide text-gold-soft">Services</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href={PATHS.texas} className="text-paper/85 no-underline hover:text-white">
                Texas DPS
              </Link>
            </li>
            <li>
              <Link href={PATHS.globalEntry} className="text-paper/85 no-underline hover:text-white">
                Global Entry & NEXUS
              </Link>
            </li>
            <li>
              <Link href={PATHS.florida} className="text-paper/85 no-underline hover:text-white">
                Florida DHSMV
              </Link>
            </li>
            <li>
              <Link href={PATHS.newJersey} className="text-paper/85 no-underline hover:text-white">
                New Jersey MVC
              </Link>
            </li>
            <li>
              <Link href={PATHS.locations} className="text-paper/85 no-underline hover:text-white">
                Texas locations
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-gold-soft">Company</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href={PATHS.roadTest} className="text-paper/85 no-underline">
                Texas road tests
              </Link>
            </li>
            <li>
              <Link href={PATHS.firstTime} className="text-paper/85 no-underline">
                Texas first licenses
              </Link>
            </li>
            <li>
              <Link href={PATHS.guides} className="text-paper/85 no-underline">
                Guides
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
