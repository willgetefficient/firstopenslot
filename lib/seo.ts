import type { Metadata } from "next";
import { BRAND, CANONICAL_ORIGIN } from "@/lib/site";

export const OG_IMAGE_URL = `${CANONICAL_ORIGIN}/og.jpg`;

export const OG_IMAGE = {
  url: OG_IMAGE_URL,
  width: 1200,
  height: 630,
  alt: `${BRAND} appointment concierge`,
  type: "image/jpeg",
} as const;

function documentTitle(title: string, path: string): string {
  if (path === "/" || title.includes(BRAND)) return title;
  return `${title} | ${BRAND}`;
}

function absoluteUrl(path: string): string {
  if (path === "/") return `${CANONICAL_ORIGIN}/`;
  return `${CANONICAL_ORIGIN}${path}`;
}

export function pageMetadata({
  title,
  description,
  path,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
}): Metadata {
  const resolvedTitle = documentTitle(title, path);
  const url = absoluteUrl(path);

  return {
    title: { absolute: resolvedTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      title: resolvedTitle,
      description,
      url,
      type,
      siteName: BRAND,
      locale: "en_US",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description,
      images: [OG_IMAGE_URL],
    },
  };
}

export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
