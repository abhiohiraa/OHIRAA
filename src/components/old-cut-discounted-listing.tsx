import { CollectionListing } from "@/components/collection-listing";
import { findExactProductBySlug, type CollectionProduct } from "@/lib/collection-catalogs";
import type { PublicCollectionSeoPayload } from "@/lib/collection-seo/types";

export const discountedCategories = [
  "All",
  "Rings",
  "Necklaces",
  "Bracelets",
  "Earrings",
  "For Him",
] as const;

const discountedOffers: ReadonlyArray<{ slug: string; discountPercent: number }> = [
  { slug: "eternal-solis-ring", discountPercent: 25 },
  { slug: "aria-diamond-tennis-necklace", discountPercent: 20 },
  { slug: "celeste-diamond-eternity-band", discountPercent: 30 },
  { slug: "eternal-round-diamond-tennis-bracelet", discountPercent: 20 },
  { slug: "diamond-floral-stud-earrings", discountPercent: 25 },
  { slug: "sovereign-onyx-signet-ring", discountPercent: 15 },
  { slug: "sapphire-deco-cocktail-ring", discountPercent: 25 },
  { slug: "solstice-triple-layered-necklace", discountPercent: 20 },
  { slug: "verde-emerald-tennis-bracelet", discountPercent: 30 },
  { slug: "teardrop-drop-earrings", discountPercent: 15 },
  { slug: "monarch-gold-link-bracelet", discountPercent: 20 },
  { slug: "noor-halo-diamond-mangalsutra", discountPercent: 25 },
  { slug: "blush-pave-hinged-bangle", discountPercent: 20 },
  { slug: "knot-statement-earrings", discountPercent: 25 },
  { slug: "obsidian-bevel-cufflinks", discountPercent: 15 },
];

const discountedProducts: CollectionProduct[] = discountedOffers.flatMap(
  ({ slug, discountPercent }) => {
    const product = findExactProductBySlug(slug);
    if (!product) return [];
    const originalPrice = Math.round(product.price / (1 - discountPercent / 100));
    if (originalPrice <= product.price) return [];
    return [{ ...product, compareAtPrice: originalPrice }];
  },
);

export function OldCutDiscountedListing({
  category = "All",
  seo,
}: {
  category?: string;
  seo?: PublicCollectionSeoPayload | null;
}) {
  return (
    <CollectionListing
      collectionSlug="rings"
      collectionName="Special Offers"
      wishlistPrefix="special-offers"
      curatedPath="/antique-old-cut-jewelry"
      initialCategory={category}
      seo={seo}
      hero={{
        eyebrow: "OHIRAA · EXCLUSIVE DISCOUNTS",
        title: "Exclusive Offers & Discounts",
        subtitle: "Up to 30% off selected fine jewellery across rings, necklaces, bracelets, earrings, and pieces for him.",
        meta: "Limited-Time Savings · Up to 30% Off",
        imageSrc: "/assets/collections/discount-banner-poster.jpg",
        imageAlt: "OHIRAA fine 18K gold and diamond jewellery arranged on deep burgundy silk velvet for exclusive offers",
      }}
      categories={[...discountedCategories]}
      products={discountedProducts}
      searchPlaceholder="Search discounted pieces..."
      emptyNoun="pieces"
      posters={[
        {
          href: "/lookbook",
          imageSrc: "/assets/lookbook/collection/image-2.png",
          imageAlt: "Deia Collection fine jewellery editorial",
          title: "Deia Collection",
          subtitle: "Classic carvings to embody timeless elegance.",
          ctaLabel: "Explore Collection",
        },
        {
          href: "/lookbook/amore",
          imageSrc: "/assets/lookbook/collection/image-3.png",
          imageAlt: "Amore Collection fine jewellery editorial",
          title: "Light, Sculpted",
          subtitle: "Where precision meets everyday diamond radiance.",
          ctaLabel: "Explore Signature",
        },
      ]}
    />
  );
}
