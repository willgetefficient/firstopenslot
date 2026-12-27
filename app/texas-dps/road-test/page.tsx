import { notFound } from "next/navigation";
import { ServiceArticle } from "@/components/ServiceArticle";
import { getService } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { PATHS } from "@/lib/site";

const service = getService("texas-dps-road-test-appointment");

export const metadata = pageMetadata({
  title: service?.metaTitle ?? "Texas DPS Road Test Appointment",
  description: service?.metaDescription ?? "Texas DPS road test appointment concierge.",
  path: PATHS.roadTest,
});

export default function RoadTestPage() {
  if (!service) notFound();
  return <ServiceArticle service={service} path={PATHS.roadTest} />;
}
