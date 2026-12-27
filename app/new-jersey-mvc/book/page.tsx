import { VerticalBookPage } from "@/components/VerticalBookPage";
import { pageMetadata } from "@/lib/seo";
import { VERTICALS } from "@/lib/verticals";

const vertical = VERTICALS["new-jersey-mvc"];

export const metadata = pageMetadata({
  title: vertical.bookTitle,
  description: vertical.bookDescription,
  path: vertical.bookPath,
});

export default function NewJerseyMvcBookPage({
  searchParams,
}: {
  searchParams: Promise<{ metro?: string; office?: string }>;
}) {
  return <VerticalBookPage verticalId="new-jersey-mvc" searchParams={searchParams} />;
}
