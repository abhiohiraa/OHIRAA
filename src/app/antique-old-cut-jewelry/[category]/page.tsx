import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header, Footer } from "@/components/chrome";
import {
  discountedCategories,
  OldCutDiscountedListing,
} from "@/components/old-cut-discounted-listing";
import { slugifyCategory } from "@/lib/collection-catalogs";
import { getCanonicalUrl } from "@/lib/subcategory-routes";

function findCategory(slug: string) {
  return discountedCategories.find(
    (category) => category !== "All" && slugifyCategory(category) === slug,
  );
}

export function generateStaticParams() {
  return discountedCategories
    .filter((category) => category !== "All")
    .map((category) => ({ category: slugifyCategory(category) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: slug } = await params;
  const category = findCategory(slug);
  if (!category) return { title: "Page not found | OHIRAA" };
  return {
    title: `Discounted ${category} | Special Offers | OHIRAA`,
    description: `Explore specially priced OHIRAA ${category.toLowerCase()} with exclusive savings.`,
    alternates: { canonical: getCanonicalUrl(`/antique-old-cut-jewelry/${slug}`) },
  };
}

export default async function AntiqueOldCutCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const category = findCategory((await params).category);
  if (!category) notFound();
  return <><Header /><OldCutDiscountedListing category={category} /><Footer /></>;
}
