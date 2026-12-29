import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { OG_IMAGE, OG_IMAGE_URL } from "@/lib/seo";
import { BRAND, CANONICAL_ORIGIN, DISCLAIMER } from "@/lib/site";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source",
});

const DEFAULT_TITLE = `${BRAND} | Lock the Slot by Text`;
const DEFAULT_DESCRIPTION =
  "Independent SMS service for hard-to-get appointments, including Texas DPS, Global Entry, Florida DHSMV, and New Jersey MVC. Texas, Florida, and New Jersey charge $39 after confirmation. Global Entry and NEXUS alerts are $29.";

export const metadata: Metadata = {
  metadataBase: new URL("https://firstopenslot.com"),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${BRAND}`,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: BRAND,
  robots: { index: true, follow: true },
  openGraph: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: `${CANONICAL_ORIGIN}/`,
    type: "website",
    siteName: BRAND,
    locale: "en_US",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [OG_IMAGE_URL],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fraunces.variable} ${sourceSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-cream text-ink">
        <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-paper focus:px-3 focus:py-2">
          Skip to content
        </a>
        <div className="bg-navy px-4 py-2 text-center text-xs leading-5 text-paper/90">{DISCLAIMER}</div>
        <SiteHeader />
        <div id="content" className="flex-1">
          {children}
        </div>
        <SiteFooter />
      </body>
    </html>
  );
}
