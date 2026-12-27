import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  async redirects() {
    return [
      { source: "/book", destination: "/texas-dps/book", permanent: true },
      { source: "/locations", destination: "/texas-dps/locations", permanent: true },
      { source: "/locations/:slug", destination: "/texas-dps/locations/:slug", permanent: true },
      { source: "/services", destination: "/texas-dps", permanent: true },
      {
        source: "/services/texas-dps-road-test-appointment",
        destination: "/texas-dps/road-test",
        permanent: true,
      },
      {
        source: "/services/first-time-texas-driver-license",
        destination: "/texas-dps/first-time-license",
        permanent: true,
      },
      { source: "/guides", destination: "/texas-dps/guides", permanent: true },
      { source: "/guides/:slug", destination: "/texas-dps/guides/:slug", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
