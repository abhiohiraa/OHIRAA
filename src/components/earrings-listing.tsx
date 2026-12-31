"use client";

import { earringCatalog, mergeLiveWithStaticCatalog, type CollectionProduct } from "@/lib/collection-catalogs";
import type { PublicCollectionSeoPayload } from "@/lib/collection-seo/types";
import { CollectionListing } from "./collection-listing";

export { earringCatalog };

const categories = ["All", "Stud Earrings", "Hoops & Huggies Earrings", "Drop & Dangle Earrings", "Cocktail & Statement Earrings"];

export function EarringsListing({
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
      products={mergeLiveWithStaticCatalog(liveProducts, earringCatalog)}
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
      seo={seo}
    />
  );
}
