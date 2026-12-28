import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header, Footer } from "@/components/chrome";
import { LookbookCollectionListing } from "@/components/lookbook-collection-listing";
import { isLookbookSlug, lookbookCopy } from "@/lib/lookbook-collections";
import { getCanonicalUrl } from "@/lib/subcategory-routes";

export function generateStaticParams() {
  return [{ slug: "bloom" }, { slug: "amore" }, { slug: "grace" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!isLookbookSlug(slug)) return { title: "Page not found | OHIRAA" };
  const copy = lookbookCopy[slug];
  return {
    title: `${copy.title} Collection | Look Book | OHIRAA`,
    description: `${copy.tagline} ${copy.heroExcerpt}`,
    alternates: { canonical: getCanonicalUrl(`/lookbook/${slug}/collection`) },
  };
}

export default async function LookbookCollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isLookbookSlug(slug)) notFound();
  return (
    <>
      <Header />
      <LookbookCollectionListing slug={slug} />
      <Footer />
    </>
  );
}
