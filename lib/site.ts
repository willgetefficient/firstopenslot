export const BRAND = "First Open Slot";
export const CANONICAL_ORIGIN = "https://firstopenslot.com";
export const SUPPORT_EMAIL = "support@firstopenslot.com";
export const FEE_DOLLARS = 39;
export const FEE_CENTS = 3900;
export const TAGLINE = "SMS concierge for hard-to-get appointments";

export const DISCLAIMER =
  "First Open Slot is an independent appointment concierge. We are not affiliated with, endorsed by, or operated by the Texas Department of Public Safety or any government agency.";

export const SMS_PROMISE =
  "We communicate by SMS text. Reply with the one-time verification code when a slot opens. We book the appointment in your name.";

export const PATHS = {
  home: "/",
  texas: "/texas-dps",
  book: "/texas-dps/book",
  locations: "/texas-dps/locations",
  location: (slug: string) => `/texas-dps/locations/${slug}`,
  roadTest: "/texas-dps/road-test",
  firstTime: "/texas-dps/first-time-license",
  guides: "/texas-dps/guides",
  guide: (slug: string) => `/texas-dps/guides/${slug}`,
} as const;

export function siteUrl(): string {
  const fromEnv = process.env.SITE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  return CANONICAL_ORIGIN;
}

export const NAV = [
  { href: PATHS.texas, label: "Texas DPS" },
  { href: PATHS.roadTest, label: "Road tests" },
  { href: PATHS.locations, label: "Locations" },
  { href: PATHS.guides, label: "Guides" },
] as const;
