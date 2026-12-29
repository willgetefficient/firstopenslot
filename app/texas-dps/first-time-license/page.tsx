import { notFound } from "next/navigation";
import { ServiceArticle } from "@/components/ServiceArticle";
import { getService } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { PATHS } from "@/lib/site";

const service = getService("first-time-texas-driver-license");

export const metadata = pageMetadata({
  title: service?.metaTitle ?? "First Time Texas Driver License Appointment",
  description: service?.metaDescription ?? "First-time Texas driver license appointment concierge.",
  path: PATHS.firstTime,
});

export default function FirstTimeLicensePage() {
  if (!service) notFound();
  return <ServiceArticle service={service} path={PATHS.firstTime} />;
}
