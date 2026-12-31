"use client";

import { mergeLiveWithStaticCatalog, ringCatalog, type CollectionProduct } from "@/lib/collection-catalogs";
import type { PublicCollectionSeoPayload } from "@/lib/collection-seo/types";
import { CollectionListing } from "./collection-listing";

export { ringCatalog };

const categories = ["All", "Solitaire Rings", "Eternity Bands", "Fashion Rings", "Toi Et Moi Rings", "Cocktail Rings"];

export function RingsListing({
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
      collectionSlug="rings"
      collectionName="Rings"
      wishlistPrefix="ring"
      hero={{
        eyebrow: "OHIRAA · FINE RINGS",
        title: "Crafted to Mark Forever",
        subtitle: "18K gold solitaires, eternity bands, and sculptural statement rings adorned with conflict-free diamonds.",
        meta: "18K Gold · Conflict-Free Diamonds",
        imageSrc: "/assets/collections/rings-hero-poster.jpg",
        imageAlt: "18K yellow gold solitaire, eternity, and emerald-cut diamond rings arranged on deep burgundy velvet",
      }}
      categories={categories}
      products={mergeLiveWithStaticCatalog(liveProducts, ringCatalog)}
      searchPlaceholder="Search rings..."
      emptyNoun="rings"
      posters={[
        {
          href: "/lookbook",
          imageSrc: "/assets/lookbook/collection/image-1.png",
          imageAlt: "Deia Collection fine rings editorial",
          title: "Deia Collection",
          subtitle: "Classic carvings to embody timeless elegance.",
          ctaLabel: "Explore Collection",
        },
        {
          href: "/lookbook/bloom",
          imageSrc: "/assets/lookbook/collection/image-3.png",
          imageAlt: "Bloom Edit fine jewellery editorial",
          title: "Light, Sculpted",
          subtitle: "Where precision meets everyday diamond radiance.",
          ctaLabel: "Explore Signature",
        },
      ]}
      initialCategory={initialCategory}
      seo={seo}
    />
  );
}
