import type { MetadataRoute } from "next";
import { guides } from "@/lib/content";
import { allLocationSlugs } from "@/lib/locations";
import { PATHS, siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const now = new Date();
  const staticPaths = [
    PATHS.home,
    PATHS.texas,
    PATHS.book,
    PATHS.locations,
    PATHS.roadTest,
    PATHS.firstTime,
    PATHS.guides,
    "/privacy",
    "/terms",
    "/disclaimer",
  ];

  return [
    ...staticPaths.map((path) => ({
      url: path === "/" ? `${base}/` : `${base}${path}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: path === "/" ? 1 : 0.7,
    })),
    ...allLocationSlugs().map((slug) => ({
      url: `${base}${PATHS.location(slug)}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...guides.map((guide) => ({
      url: `${base}${PATHS.guide(guide.slug)}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
