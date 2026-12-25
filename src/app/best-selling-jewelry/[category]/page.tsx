import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header, Footer } from "@/components/chrome";
import { BestSellersListing, bestSellerCategories } from "@/components/best-sellers-listing";
import { slugifyCategory } from "@/lib/collection-catalogs";
import { getCanonicalUrl } from "@/lib/subcategory-routes";

function findCategory(slug: string) {
  return bestSellerCategories.find(
    (category) => category !== "All" && slugifyCategory(category) === slug,
  );
}

export function generateStaticParams() {
  return bestSellerCategories
    .filter((category) => category !== "All")
    .map((category) => ({ category: slugifyCategory(category) }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category: slug } = await params;
  const category = findCategory(slug);
  if (!category) return { title: "Page not found | OHIRAA" };
  return {
    title: `Best Selling ${category} | OHIRAA`,
    description: `Explore OHIRAA's best selling ${category.toLowerCase()}.`,
    alternates: { canonical: getCanonicalUrl(`/best-selling-jewelry/${slug}`) },
  };
}

export default async function BestSellersCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const category = findCategory((await params).category);
  if (!category) notFound();
  return <><Header /><BestSellersListing category={category} /><Footer /></>;
}
