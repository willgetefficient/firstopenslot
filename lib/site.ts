export const BRAND = "First Open Slot";
export const CANONICAL_ORIGIN = "https://firstopenslot.com";
export const SUPPORT_EMAIL = "support@firstopenslot.com";
export const FEE_DOLLARS = 39;
export const FEE_CENTS = 3900;
export const ALERT_FEE_DOLLARS = 29;
export const ALERT_FEE_CENTS = 2900;
export const ALERT_WINDOW_DAYS = 90;
export const NEXUS_INTERVIEW_DEADLINE = "April 1, 2027";
export const TAGLINE = "SMS concierge for hard-to-get appointments";

export const DISCLAIMER =
  "First Open Slot is an independent appointment concierge. We are not affiliated with, endorsed by, or operated by the Texas Department of Public Safety, U.S. Customs and Border Protection, the Department of Homeland Security, FLHSMV, county tax collectors, the New Jersey Motor Vehicle Commission, or any government agency.";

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
  globalEntry: "/global-entry",
  globalEntryBook: "/global-entry/book",
  florida: "/florida-dhsmv",
  floridaBook: "/florida-dhsmv/book",
  newJersey: "/new-jersey-mvc",
  newJerseyBook: "/new-jersey-mvc/book",
} as const;

export function siteUrl(): string {
  const fromEnv = process.env.SITE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  return CANONICAL_ORIGIN;
}

export const NAV = [
  { href: PATHS.texas, label: "Texas DPS" },
  { href: PATHS.globalEntry, label: "Global Entry" },
  { href: PATHS.florida, label: "Florida DHSMV" },
  { href: PATHS.newJersey, label: "New Jersey MVC" },
] as const;
