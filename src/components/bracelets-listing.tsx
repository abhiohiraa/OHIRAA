"use client";

import { braceletCatalog, mergeLiveWithStaticCatalog, type CollectionProduct } from "@/lib/collection-catalogs";
import type { PublicCollectionSeoPayload } from "@/lib/collection-seo/types";
import { CollectionListing } from "./collection-listing";

export { braceletCatalog };

const categories = ["All", "Tennis Bracelets", "Cuff Bracelet / Bangles", "Chain Bracelets", "Charm Bracelets"];

export function BraceletsListing({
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
      collectionSlug="bracelets"
      collectionName="Bracelets"
      wishlistPrefix="bracelet"
      hero={{
        eyebrow: "OHIRAA · FINE BRACELETS",
        title: "Elegance in Every Gesture",
        subtitle: "Articulated diamond tennis bracelets, sculptural gold cuffs, fine chain links, and keepsake charms built to move with you.",
        meta: "18K Gold · Hand-Finished Links",
        imageSrc: "/assets/collections/bracelets-hero-poster.jpg",
        imageAlt: "18K yellow gold diamond tennis bracelet and twisted open cuff bangle resting on deep burgundy velvet",
      }}
      categories={categories}
      products={mergeLiveWithStaticCatalog(liveProducts, braceletCatalog)}
      searchPlaceholder="Search bracelets..."
      emptyNoun="bracelets"
      posters={[
        {
          href: "/lookbook",
          imageSrc: "/assets/lookbook/collection/image-3.png",
          imageAlt: "Amore Collection fine bracelets editorial",
          title: "Amore Collection",
          subtitle: "Balanced proportions made to layer from day to evening.",
          ctaLabel: "Explore Collection",
        },
        {
          href: "/lookbook/bloom",
          imageSrc: "/assets/lookbook/collection/image-1.png",
          imageAlt: "Bloom Edit fine jewellery editorial",
          title: "Light, Sculpted",
          subtitle: "Tactile gold forms illuminated by conflict-free diamonds.",
          ctaLabel: "Explore Signature",
        },
      ]}
      initialCategory={initialCategory}
      seo={seo}
    />
  );
}
