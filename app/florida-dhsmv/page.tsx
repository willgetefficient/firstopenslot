import { VerticalHubPage } from "@/components/VerticalHubPage";
import { pageMetadata } from "@/lib/seo";
import { VERTICALS } from "@/lib/verticals";

const vertical = VERTICALS["florida-dhsmv"];

export const metadata = pageMetadata({
  title: vertical.hubTitle,
  description: vertical.hubDescription,
  path: vertical.path,
});

export default function FloridaDhsmvHubPage() {
  return <VerticalHubPage verticalId="florida-dhsmv" />;
}
