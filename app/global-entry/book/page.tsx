import { VerticalBookPage } from "@/components/VerticalBookPage";
import { pageMetadata } from "@/lib/seo";
import { VERTICALS } from "@/lib/verticals";

const vertical = VERTICALS["global-entry"];

export const metadata = pageMetadata({
  title: vertical.bookTitle,
  description: vertical.bookDescription,
  path: vertical.bookPath,
});

export default function GlobalEntryBookPage({
  searchParams,
}: {
  searchParams: Promise<{ metro?: string; office?: string; status?: string }>;
}) {
  return <VerticalBookPage verticalId="global-entry" searchParams={searchParams} />;
}
