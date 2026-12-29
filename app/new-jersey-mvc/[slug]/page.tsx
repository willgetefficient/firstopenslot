import { VerticalSeoPage } from "@/components/VerticalSeoPage";
import { pageMetadata } from "@/lib/seo";
import { VERTICALS, getVerticalSeoPage } from "@/lib/verticals";

const vertical = VERTICALS["new-jersey-mvc"];

export function generateStaticParams() {
  return vertical.seoPages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getVerticalSeoPage("new-jersey-mvc", slug);
  if (!page) return {};
  return pageMetadata({
    title: page.title,
    description: page.description,
    path: `${vertical.path}/${page.slug}`,
  });
}

export default async function NewJerseyMvcLocationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <VerticalSeoPage verticalId="new-jersey-mvc" slug={slug} />;
}
