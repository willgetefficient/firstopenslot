import Link from "next/link";
import { guides } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Texas DPS Appointment Guides",
  description:
    "Guides for faster Texas DPS appointments and a road-test checklist for parents and teens.",
  path: "/texas-dps/guides",
});

export default function GuidesIndexPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-display text-4xl text-navy">Guides</h1>
      <div className="mt-6 grid gap-4">
        {guides.map((guide) => (
          <Link key={guide.slug} href={`/texas-dps/guides/${guide.slug}`} className="rounded-2xl border border-line bg-paper p-6 no-underline">
            <h2 className="font-display text-2xl text-navy">{guide.title}</h2>
            <p className="mt-3 leading-7 text-muted">{guide.summary}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
