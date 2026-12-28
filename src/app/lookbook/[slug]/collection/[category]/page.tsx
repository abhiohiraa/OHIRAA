import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header, Footer } from "@/components/chrome";
import {
  getLookbookCollectionCategories,
  LookbookCollectionListing,
  resolveLookbookCategoryParam,
} from "@/components/lookbook-collection-listing";
import { slugifyCategory } from "@/lib/collection-catalogs";
import { isLookbookSlug, lookbookCopy, type LookbookSlug } from "@/lib/lookbook-collections";
import { getCanonicalUrl } from "@/lib/subcategory-routes";

const slugs: LookbookSlug[] = ["bloom", "amore", "grace"];

export function generateStaticParams() {
  return slugs.flatMap((slug) =>
    getLookbookCollectionCategories(slug)
      .filter((category) => category !== "All")
      .map((category) => ({ slug, category: slugifyCategory(category) })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; category: string }>;
}): Promise<Metadata> {
  const { slug, category: categorySlug } = await params;
  if (!isLookbookSlug(slug)) return { title: "Page not found | OHIRAA" };
  const category = resolveLookbookCategoryParam(slug, categorySlug);
  if (!category) return { title: "Page not found | OHIRAA" };
  const copy = lookbookCopy[slug];
  return {
    title: `${copy.title} ${category} | Look Book | OHIRAA`,
    description: `Explore ${category.toLowerCase()} from the OHIRAA ${copy.title} collection.`,
    alternates: { canonical: getCanonicalUrl(`/lookbook/${slug}/collection/${categorySlug}`) },
  };
}

export default async function LookbookCollectionCategoryPage({
  params,
}: {
  params: Promise<{ slug: string; category: string }>;
}) {
  const { slug, category: categorySlug } = await params;
  if (!isLookbookSlug(slug)) notFound();
  const category = resolveLookbookCategoryParam(slug, categorySlug);
  if (!category) notFound();
  return (
    <>
      <Header />
      <LookbookCollectionListing slug={slug} category={category} />
      <Footer />
    </>
  );
}
