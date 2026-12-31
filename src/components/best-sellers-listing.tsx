import { CollectionListing } from "@/components/collection-listing";
import { findExactProductBySlug, type CollectionProduct } from "@/lib/collection-catalogs";
import type { PublicCollectionSeoPayload } from "@/lib/collection-seo/types";

export const bestSellerCategories = [
  "All",
  "Rings",
  "Necklaces",
  "Bracelets",
  "Earrings",
  "For Him",
] as const;

const featuredSlugs = [
  "eternal-solis-ring",
  "celeste-solitaire-pendant-necklace",
  "celeste-diamond-eternity-band",
  "eternal-round-diamond-tennis-bracelet",
  "diamond-floral-stud-earrings",
  "sovereign-onyx-signet-ring",
  "emerald-ribbed-statement-ring",
  "toi-et-moi-duo-ring",
  "bloom-floral-diamond-necklace",
  "verde-emerald-tennis-bracelet",
  "pear-halo-drop-earrings",
  "monarch-gold-link-bracelet",
  "lumiere-lattice-diamond-collar",
  "aura-halo-diamond-bracelet",
  "meridian-gold-dress-watch",
];

const products = featuredSlugs
  .map(findExactProductBySlug)
  .filter((product): product is CollectionProduct => Boolean(product));

export function BestSellersListing({
  category = "All",
  seo,
}: {
  category?: string;
  seo?: PublicCollectionSeoPayload | null;
}) {
  return (
    <CollectionListing
      collectionSlug="rings"
      collectionName="Best Sellers"
      wishlistPrefix="best-sellers"
      curatedPath="/best-selling-jewelry"
      initialCategory={category}
      seo={seo}
      hero={{
        eyebrow: "OHIRAA · BEST SELLERS",
        title: "Most-Loved Pieces",
        subtitle: "Iconic 18K gold rings, radiant necklaces, sculpted bracelets, luminous earrings, and tailored pieces for him.",
        meta: "18K Gold · Conflict-Free Diamonds",
        imageSrc: "/assets/collections/best-selling-jewelry-image.png",
        imageAlt: "Curated selection of OHIRAA best selling fine gold and diamond jewellery",
      }}
      categories={[...bestSellerCategories]}
      products={products}
      searchPlaceholder="Search best sellers..."
      emptyNoun="pieces"
      posters={[
        {
          href: "/lookbook",
          imageSrc: "/assets/lookbook/collection/image-1.png",
          imageAlt: "Deia Collection fine jewellery editorial",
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
    />
  );
}
