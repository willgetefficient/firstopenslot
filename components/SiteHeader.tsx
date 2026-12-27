import Link from "next/link";
import { BRAND, NAV } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-navy no-underline">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-navy text-sm font-semibold text-gold-soft">
            FO
          </span>
          <span className="font-display text-xl tracking-tight">{BRAND}</span>
        </Link>
        <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-navy" aria-label="Primary">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="no-underline hover:text-gold">
              {item.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/"
          className="rounded-full bg-navy px-4 py-2 text-sm font-semibold text-paper no-underline hover:bg-navy-deep"
        >
          Start a request
        </Link>
      </div>
    </header>
  );
}
