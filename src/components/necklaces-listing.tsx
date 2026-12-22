"use client";

import { necklaceCatalog } from "@/lib/collection-catalogs";
import { CollectionListing } from "./collection-listing";

export { necklaceCatalog };

const categories = [
  "All",
  "Tennis Necklaces",
  "Layered Necklaces",
  "Solitaire Pendant Necklaces",
  "Initial Pendant Necklaces",
  "Statement Necklaces",
  "Choker & Collar Necklaces",
  "Pearl Necklaces",
  "Mangalsutra",
];

const priceFilters = [
  { label: "All Prices", value: "all" },
  { label: "Under $650", value: "under-650", max: 649.99 },
  { label: "$650 – $1,150", value: "650-1150", min: 650, max: 1150 },
  { label: "Above $1,150", value: "above-1150", min: 1150.01 },
];

export function NecklacesListing({ initialCategory }: { initialCategory?: string }) {
  return (
    <CollectionListing
      collectionSlug="necklaces"
      collectionName="Necklaces"
      wishlistPrefix="necklace"
      hero={{
        eyebrow: "OHIRAA · FINE NECKLACES",
        title: "Grace Upon Every Neckline",
        subtitle: "Fluid diamond tennis strands, delicate layered chains, luminous pendants, and heritage mangalsutras crafted in 18K gold.",
        meta: "18K Gold · Conflict-Free Diamonds",
        imageSrc: "/assets/collections/necklaces-hero-poster.jpg",
        imageAlt: "18K yellow gold diamond tennis necklace and solitaire pendant draped on deep burgundy velvet",
      }}
      categories={categories}
      priceFilters={priceFilters}
      products={necklaceCatalog}
      searchPlaceholder="Search necklaces..."
      emptyNoun="necklaces"
      posters={[
        {
          href: "/lookbook",
          imageSrc: "/assets/lookbook/collection/image-1.png",
          imageAlt: "Deia Collection fine necklaces editorial",
          title: "Deia Collection",
          subtitle: "Luminous pendants composed for effortless layering.",
          ctaLabel: "Explore Collection",
        },
        {
          href: "/lookbook/bloom",
          imageSrc: "/assets/lookbook/collection/image-2.png",
          imageAlt: "Bloom Edit fine jewellery editorial",
          title: "Light, Sculpted",
          subtitle: "Fine chains and floral motifs shaped to catch every glance.",
          ctaLabel: "Explore Signature",
        },
      ]}
      initialCategory={initialCategory}
    />
  );
}
