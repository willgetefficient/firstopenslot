import { VerticalBookPage } from "@/components/VerticalBookPage";
import { pageMetadata } from "@/lib/seo";
import { VERTICALS } from "@/lib/verticals";

const vertical = VERTICALS["florida-dhsmv"];

export const metadata = pageMetadata({
  title: vertical.bookTitle,
  description: vertical.bookDescription,
  path: vertical.bookPath,
});

export default function FloridaDhsmvBookPage({
  searchParams,
}: {
  searchParams: Promise<{ metro?: string; office?: string }>;
}) {
  return <VerticalBookPage verticalId="florida-dhsmv" searchParams={searchParams} />;
}
