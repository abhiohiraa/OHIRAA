"use client";

import { earringCatalog } from "@/lib/collection-catalogs";
import { CollectionListing } from "./collection-listing";

export { earringCatalog };

const categories = ["All", "Stud Earrings", "Hoops & Huggies Earrings", "Drop & Dangle Earrings", "Cocktail & Statement Earrings"];
const priceFilters = [
  { label: "All Prices", value: "all" },
  { label: "Under $350", value: "under-350", max: 349.99 },
  { label: "$350 – $410", value: "350-410", min: 350, max: 410 },
  { label: "Above $410", value: "above-410", min: 410.01 },
];

export function EarringsListing({ initialCategory }: { initialCategory?: string }) {
  return (
    <CollectionListing
      collectionSlug="earrings"
      collectionName="Earrings"
      wishlistPrefix="earring"
      hero={{
        eyebrow: "OHIRAA · FINE EARRINGS",
        title: "Radiance in Every Silhouette",
        subtitle: "Sculptural 18K gold hoops, luminous diamond studs, and delicate drops designed for effortless poise.",
        meta: "18K Gold · Hand-Set Brilliance",
        imageSrc: "/assets/collections/earrings-hero-poster.jpg",
        imageAlt: "18K yellow gold huggie hoops and diamond stud earrings resting on deep burgundy velvet",
      }}
      categories={categories}
      priceFilters={priceFilters}
      products={earringCatalog}
      searchPlaceholder="Search earrings..."
      emptyNoun="earrings"
      posters={[
        {
          href: "/lookbook",
          imageSrc: "/assets/lookbook/collection/image-2.png",
          imageAlt: "Deia Collection fine earrings editorial",
          title: "Deia Collection",
          subtitle: "Sculptural drop silhouettes in warm 18K gold.",
          ctaLabel: "Explore Collection",
        },
        {
          href: "/lookbook/bloom",
          imageSrc: "/assets/lookbook/collection/image-3.png",
          imageAlt: "Bloom Edit fine jewellery editorial",
          title: "Light, Sculpted",
          subtitle: "Everyday diamond radiance crafted to linger.",
          ctaLabel: "Explore Signature",
        },
      ]}
      initialCategory={initialCategory}
    />
  );
}
