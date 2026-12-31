"use client";

import { forHimCatalog, mergeLiveWithStaticCatalog, type CollectionProduct } from "@/lib/collection-catalogs";
import type { PublicCollectionSeoPayload } from "@/lib/collection-seo/types";
import { CollectionListing } from "./collection-listing";

export { forHimCatalog };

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

export function ForHimListing({
  initialCategory,
  seo,
  liveProducts,
}: {
  initialCategory?: string;
  seo?: PublicCollectionSeoPayload | null;
  liveProducts?: CollectionProduct[];
}) {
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
      products={mergeLiveWithStaticCatalog(liveProducts, forHimCatalog)}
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
      seo={seo}
    />
  );
}
