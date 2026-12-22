"use client";

import { ringCatalog } from "@/lib/collection-catalogs";
import { CollectionListing } from "./collection-listing";

export { ringCatalog };

const categories = ["All", "Solitaire Rings", "Eternity Bands", "Fashion Rings", "Toi Et Moi Rings", "Cocktail Rings"];
const priceFilters = [
  { label: "All Prices", value: "all" },
  { label: "Under $540", value: "under-540", max: 539.99 },
  { label: "$540 – $810", value: "540-810", min: 540, max: 810 },
  { label: "Above $810", value: "above-810", min: 810.01 },
];

const ringAttributeGroups = [
  { title: "Sub Category", options: ["Cocktail & Statement Rings", "Daily Wear Rings", "Engagement Rings", "Eternity Band Rings", "Solitaire Rings", "Stackable Rings", "Toi et Moi Rings"] },
  { title: "Occasion", options: ["bridal", "daily-wear", "evening", "festive", "gift", "office"] },
  { title: "Audience", options: ["women"] },
  { title: "Metal", options: ["14kt", "18kt", "925-silver", "9kt", "gold", "silver"] },
  { title: "Stone", options: ["baguette", "cushion", "emerald-cut", "heart", "lab-grown-diamond", "lab-grown-gemstone", "marquise", "oval", "pear", "princess", "round"] },
  { title: "Style", options: ["classic", "cluster", "eternity", "halo", "minimal", "modern", "solitaire", "statement", "toi-et-moi"] },
  { title: "Metal Type", options: ["Gold", "Silver"] },
  { title: "Metal Color", options: ["Rose", "White", "Yellow"] },
  { title: "Metal Purity", options: ["14KT", "18KT", "925 SILVER", "9KT"] },
  { title: "Gemstone Type", options: ["Diamond", "Gemstone"] },
  { title: "Gemstone Color", options: ["Amethyst (Purple)", "Aquamarine (Aqua Blue)", "Citrine (Yellow)", "Diamond (Blue)", "Diamond (Green)", "Diamond (Pink)", "Diamond (White)", "Diamond (Yellow)", "Emerald (Green)", "Onyx (Black)", "Peridot (Parrot Green)", "Ruby (Red)", "Sapphire (Blue)", "Sapphire (Pink)"] },
  { title: "Gemstone Quality", options: ["Laboratory Grown"] },
  { title: "Diamond Quality", options: ["VVS-VS/D-E-F"] },
  { title: "Stone Shape", options: ["Asscher", "Baguette", "Calf", "Emerald", "Heart", "Hexagon", "Kite", "Long Cushion", "Long Radiant", "Marquise", "Octagon", "Oval", "Pear", "Princess", "Round", "Shield", "Square Cushion", "Square Emerald", "Square Radiant", "Star", "Trillion"] },
];

export function RingsListing({ initialCategory }: { initialCategory?: string }) {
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
      priceFilters={priceFilters}
      attributeGroups={ringAttributeGroups}
      products={ringCatalog}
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
    />
  );
}
