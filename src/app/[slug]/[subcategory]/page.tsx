import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header, Footer } from "@/components/chrome";
import { BraceletsListing } from "@/components/bracelets-listing";
import { EarringsListing } from "@/components/earrings-listing";
import { ForHimListing } from "@/components/for-him-listing";
import { NecklacesListing } from "@/components/necklaces-listing";
import { RingsListing } from "@/components/rings-listing";
import type { CollectionSlug } from "@/lib/collection-catalogs";
import { subcategoryCatalogCategories } from "@/lib/subcategory-routes";

type Route = { collection: CollectionSlug; subcategory: string; label: string };
function findRoute(collection: string, subcategory: string): Route | undefined {
  if (!(collection in subcategoryCatalogCategories)) return undefined;
  const collectionSlug = collection as CollectionSlug;
  const label = subcategoryCatalogCategories[collectionSlug][subcategory];
  return label ? { collection: collectionSlug, subcategory, label } : undefined;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; subcategory: string }> }): Promise<Metadata> {
  const { slug, subcategory } = await params;
  const route = findRoute(slug, subcategory);
  if (!route) return { title: "Collection not found | OHIRAA" };
  return { title: `${route.label} | OHIRAA`, description: `Explore ${route.label.toLowerCase()} from OHIRAA.` };
}

export default async function SubcategoryPage({ params }: { params: Promise<{ slug: string; subcategory: string }> }) {
  const { slug, subcategory } = await params;
  const route = findRoute(slug, subcategory);
  if (!route) notFound();
  // The listing resolves URL slugs against its category names. Passing the
  // display label here leaves the default "All" filter selected.
  const listingProps = { initialCategory: route.subcategory };
  let listing;
  switch (route.collection) {
    case "rings": listing = <RingsListing {...listingProps} />; break;
    case "necklaces": listing = <NecklacesListing {...listingProps} />; break;
    case "bracelets": listing = <BraceletsListing {...listingProps} />; break;
    case "earrings": listing = <EarringsListing {...listingProps} />; break;
    case "for-him": listing = <ForHimListing {...listingProps} />; break;
  }
  return <><Header />{listing}<Footer /></>;
}

