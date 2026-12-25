"use client";

import { forHimCatalog, sharedCollectionAttributeGroups } from "@/lib/collection-catalogs";
import { CollectionListing } from "./collection-listing";

export { forHimCatalog };

const forHimAttributeGroups = sharedCollectionAttributeGroups.filter((group) => group.key !== "gender");

const categories = [
  "All",
  "Rings",
  "Chains & Pendants",
  "Bracelets",
  "Watches",
  "Brooches",
  "Cufflinks",
  "Shirt Studs & Pins",
];

const priceFilters = [
  { label: "All Prices", value: "all" },
  { label: "Under $650", value: "under-650", max: 649.99 },
  { label: "$650 – $1,000", value: "650-1000", min: 650, max: 1000 },
  { label: "Above $1,000", value: "above-1000", min: 1000.01 },
];

export function ForHimListing({ initialCategory }: { initialCategory?: string }) {
  return (
    <CollectionListing
      collectionSlug="for-him"
      collectionName="For Him"
      wishlistPrefix="for-him"
      hero={{
        eyebrow: "OHIRAA · FOR HIM",
        title: "Distinctive by Design",
        subtitle: "Architectural signet rings, heavyweight gold links, dress watches, and tailored cufflinks forged for quiet distinction.",
        meta: "18K Gold · Tailored Craftsmanship",
        imageSrc: "/assets/categories/for-him-poster.png",
        imageAlt: "Men's 18K yellow gold and black onyx interlocking link bracelet resting on warm champagne satin",
      }}
      categories={categories}
      priceFilters={priceFilters}
      attributeGroups={forHimAttributeGroups}
      products={forHimCatalog}
      searchPlaceholder="Search men's jewellery..."
      emptyNoun="pieces"
      posters={[
        {
          href: "/lookbook",
          imageSrc: "/assets/lookbook/collection/image-2.png",
          imageAlt: "Grace Collection editorial",
          title: "Modern Heirlooms",
          subtitle: "Sharp silhouettes balanced by brushed 18K gold finishes.",
          ctaLabel: "Explore Collection",
        },
      ]}
      initialCategory={initialCategory}
    />
  );
}
