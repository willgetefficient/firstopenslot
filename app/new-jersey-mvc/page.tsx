import { VerticalHubPage } from "@/components/VerticalHubPage";
import { pageMetadata } from "@/lib/seo";
import { VERTICALS } from "@/lib/verticals";

const vertical = VERTICALS["new-jersey-mvc"];

export const metadata = pageMetadata({
  title: vertical.hubTitle,
  description: vertical.hubDescription,
  path: vertical.path,
});

export default function NewJerseyMvcHubPage() {
  return <VerticalHubPage verticalId="new-jersey-mvc" />;
}
