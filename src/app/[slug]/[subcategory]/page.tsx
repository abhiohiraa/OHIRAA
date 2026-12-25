import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Header, Footer } from "@/components/chrome";
import { BraceletsListing } from "@/components/bracelets-listing";
import { EarringsListing } from "@/components/earrings-listing";
import { ForHimListing } from "@/components/for-him-listing";
import { NecklacesListing } from "@/components/necklaces-listing";
import { RingsListing } from "@/components/rings-listing";
import { collectionLabels, type CollectionSlug } from "@/lib/collection-catalogs";
import {
  buildBreadcrumbJsonLd,
  COLLECTION_SLUGS,
  getCanonicalUrl,
  getCategoryHref,
  getLegacySubcategoryRedirect,
  getSubcategoryHref,
  getSubcategoryLabel,
  isCollectionSlug,
  subcategoryCatalogCategories,
} from "@/lib/subcategory-routes";

type Route = { collection: CollectionSlug; subcategory: string; label: string };

function findRoute(collection: string, subcategory: string): Route | undefined {
  if (!isCollectionSlug(collection)) return undefined;
  const label = getSubcategoryLabel(collection, subcategory);
  return label ? { collection, subcategory, label } : undefined;
}

export function generateStaticParams() {
  return COLLECTION_SLUGS.flatMap((slug) =>
    Object.keys(subcategoryCatalogCategories[slug]).map((subcategory) => ({
      slug,
      subcategory,
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; subcategory: string }>;
}): Promise<Metadata> {
  const { slug, subcategory } = await params;
  const route = findRoute(slug, subcategory);
  if (!route) return { title: "Collection not found | OHIRAA" };

  const parentLabel = collectionLabels[route.collection];
  const title = `${route.label} | ${parentLabel} | OHIRAA`;
  const description = `Explore OHIRAA ${route.label.toLowerCase()} in our ${parentLabel.toLowerCase()} collection — crafted in fine gold and conflict-free diamonds.`;
  const canonical = getCanonicalUrl(getSubcategoryHref(route.collection, route.subcategory));

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
    },
  };
}

export default async function SubcategoryPage({
  params,
}: {
  params: Promise<{ slug: string; subcategory: string }>;
}) {
  const { slug, subcategory } = await params;

  if (!isCollectionSlug(slug)) {
    notFound();
  }

  const route = findRoute(slug, subcategory);
  if (!route) {
    const legacyTarget = getLegacySubcategoryRedirect(slug, subcategory);
    if (legacyTarget) {
      permanentRedirect(getSubcategoryHref(slug, legacyTarget));
    }
    notFound();
  }

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: collectionLabels[route.collection], path: getCategoryHref(route.collection) },
    { name: route.label, path: getSubcategoryHref(route.collection, route.subcategory) },
  ]);

  const listingProps = { initialCategory: route.subcategory };
  let listing;
  switch (route.collection) {
    case "rings":
      listing = <RingsListing {...listingProps} />;
      break;
    case "necklaces":
      listing = <NecklacesListing {...listingProps} />;
      break;
    case "bracelets":
      listing = <BraceletsListing {...listingProps} />;
      break;
    case "earrings":
      listing = <EarringsListing {...listingProps} />;
      break;
    case "for-him":
      listing = <ForHimListing {...listingProps} />;
      break;
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Header />
      {listing}
      <Footer />
    </>
  );
}
