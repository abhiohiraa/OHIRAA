import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header, Footer } from "@/components/chrome";
import { LookbookCollectionListing } from "@/components/lookbook-collection-listing";
import {
  buildCollectionPageJsonLd,
  getPublicCollectionSeo,
  mergeCollectionMetadata,
} from "@/lib/collection-seo/server";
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
  const path = `/lookbook/${slug}/collection`;
  const base: Metadata = {
    title: `${copy.title} Collection | Look Book | OHIRAA`,
    description: `${copy.tagline} ${copy.heroExcerpt}`,
    alternates: { canonical: getCanonicalUrl(path) },
  };
  const seo = await getPublicCollectionSeo(path);
  return mergeCollectionMetadata(base, seo, path);
}

export default async function LookbookCollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isLookbookSlug(slug)) notFound();
  const path = `/lookbook/${slug}/collection`;
  const copy = lookbookCopy[slug];
  const seo = await getPublicCollectionSeo(path);
  const collectionJsonLd = buildCollectionPageJsonLd({
    name: seo?.seoTitle || `${copy.title} Collection`,
    path,
    description: seo?.metaDescription || seo?.shortDescription || `${copy.tagline} ${copy.heroExcerpt}`,
  });
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <Header />
      <LookbookCollectionListing slug={slug} seo={seo} />
      <Footer />
    </>
  );
}
