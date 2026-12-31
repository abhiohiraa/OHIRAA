import {
  resolveJewelleryTypeFromHierarchy,
  type JewelleryType,
  type ProductSpecifications,
  type ProductVariantOptions,
} from "./product-attributes";
import {
  getCategoryHref,
  getProductHref,
  getSubcategoryHref,
  getSubcategoryLabel,
  isCollectionSlug,
  resolveSubcategorySlug,
} from "./subcategory-routes";

export type CollectionSlug = "rings" | "necklaces" | "bracelets" | "earrings" | "for-him";

export type CollectionAttributeGroup = {
  key: string;
  title: string;
  options: string[];
  inputType?: "checkbox" | "radio";
};

export type ProductCategoryAssignment = {
  category: CollectionSlug;
  subcategory?: string;
};

export type CollectionProduct = {
  slug: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  category: string;
  image: string;
  studio: boolean;
  collectionSlug?: CollectionSlug;
  primaryCategory?: CollectionSlug;
  primarySubcategory?: string;
  jewelleryType?: JewelleryType;
  additionalCategories?: ProductCategoryAssignment[];
  specifications?: ProductSpecifications;
  variantOptions?: ProductVariantOptions;
  attributes?: Partial<Record<string, string[]>>;
};

export const sharedCollectionAttributeGroups: CollectionAttributeGroup[] = [
  { key: "metalColor", title: "Metal Color", options: ["Rose Gold", "White Gold", "Yellow Gold"] },
  { key: "metalPurity", title: "Metal Purity", options: ["9K", "10K", "14K", "18K"] },
  {
    key: "diamondShape",
    title: "Diamond Shape",
    options: ["Round", "Pear", "Princess", "Emerald", "Radiant", "Heart", "Marquise", "Cushion", "Baguette"],
  },
  { key: "diamondColor", title: "Diamond Color", options: ["D", "E", "F", "G"] },
  {
    key: "fancyDiamondColor",
    title: "Fancy Diamond Color",
    options: ["Yellow", "Pink", "Blue", "Green", "Champagne", "Brown", "Black"],
  },
  { key: "diamondClarity", title: "Diamond Clarity", options: ["VVS", "VS"] },
  {
    key: "colorIntensity",
    title: "Color Intensity",
    options: ["Fancy Light", "Fancy", "Fancy Intense", "Fancy Vivid", "Fancy Deep", "Fancy Dark"],
  },
  {
    key: "gemstoneType",
    title: "Gemstone Type",
    options: [
      "Sapphire",
      "Ruby",
      "Emerald",
      "Amethyst",
      "Aquamarine",
      "Morganite",
      "Tanzanite",
      "Topaz",
      "Garnet",
      "Peridot",
    ],
  },
  {
    key: "gemstoneShape",
    title: "Gemstone Shape",
    options: ["Round", "Oval", "Pear", "Princess", "Emerald", "Cushion", "Marquise", "Heart", "Radiant"],
  },
  {
    key: "stoneSetting",
    title: "Stone Setting",
    options: [
      "Prong",
      "Bezel",
      "Pavé",
      "Channel",
      "Flush",
      "Shared Prong",
      "Bar",
      "Halo",
      "Hidden Halo",
      "Cluster",
      "Pressure",
      "Micro Pavé",
    ],
  },
  { key: "collection", title: "Collection", options: ["BLOOM", "GRACE", "AMORE"] },
];

export type CollectionPriceFilter = {
  label: string;
  value: string;
  min?: number;
  max?: number;
};

export type CollectionPosterConfig = {
  href: string;
  imageSrc: string;
  imageAlt: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
};

export function mergeLiveWithStaticCatalog(
  liveProducts: CollectionProduct[] | undefined,
  staticCatalog: CollectionProduct[],
): CollectionProduct[] {
  if (!liveProducts || liveProducts.length === 0) return staticCatalog;
  const seen = new Set<string>();
  const merged: CollectionProduct[] = [];
  for (const item of [...liveProducts, ...staticCatalog]) {
    if (seen.has(item.slug)) continue;
    seen.add(item.slug);
    merged.push(item);
  }
  return merged;
}

export function slugifyCategory(value: string) {
  return value.toLowerCase().replaceAll(" ", "-").replaceAll("&", "and");
}

export function resolveCategoryFromParam(categories: string[], param?: string) {
  if (!param) return "All";
  const normalized = decodeURIComponent(param).trim().toLowerCase();
  const match = categories.find((item) => {
    const slugWithAnd = slugifyCategory(item);
    const slugSimple = item.toLowerCase().replaceAll(" ", "-");
    const slugClean = item.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return slugWithAnd === normalized || slugSimple === normalized || slugClean === normalized;
  });
  return match ?? "All";
}

export const ringCatalog: CollectionProduct[] = [
  {
    slug: "eternal-solis-ring",
    name: "Eternal Solis Ring",
    price: 490,
    category: "Solitaire Rings",
    image: "megamenu/rings-solitaire.jpg",
    studio: true,
    collectionSlug: "rings",
    primaryCategory: "rings",
    primarySubcategory: "solitaire-rings",
    jewelleryType: "ring",
    specifications: {
      gross_weight: "4.08 gm",
      total_diamond_weight: "5.06 ct",
      center_stone_weight: "3.00 ct",
      diamond_color: "D / E / F / G..Z",
      diamond_count: 45,
      diamond_shape: "Round / Pear / Princess / Emerald / Radiant / Heart / Marquise / Cushion / Baguette",
      stone_setting: "Prong / Bezel / Pave / Halo / Hidden Halo / Cluster / Pressure / Micro Pave",
      ring_width: "6.85 mm",
      ring_length: "21.05 mm",
      reference: "OH-ESR-018",
    },
  },
  { slug: "celeste-diamond-eternity-band", name: "Celeste Diamond Eternity Band", price: 670, category: "Eternity Bands", image: "megamenu/rings-eternity.jpg", studio: true, collectionSlug: "rings" },
  { slug: "emerald-ribbed-statement-ring", name: "Emerald Ribbed Statement Ring", price: 850, category: "Fashion Rings", image: "megamenu/rings-fashion.jpg", studio: true, collectionSlug: "rings" },
  { slug: "toi-et-moi-duo-ring", name: "Toi Et Moi Duo Ring", price: 750, category: "Toi Et Moi Rings", image: "megamenu/rings-toi-et-moi.jpg", studio: true, collectionSlug: "rings" },
  { slug: "sapphire-deco-cocktail-ring", name: "Sapphire Deco Cocktail Ring", price: 910, category: "Cocktail Rings", image: "megamenu/rings-cocktail.jpg", studio: true, collectionSlug: "rings" },
  { slug: "aurelia-signet-gold-ring", name: "Aurelia Signet Gold Ring", price: 520, category: "Fashion Rings", image: "megamenu/him-rings.jpg", studio: true, collectionSlug: "rings" },
  { slug: "lumina-pave-promise-ring", name: "Lumina Pavé Promise Ring", price: 580, category: "Eternity Bands", image: "categories/rings-poster.png", studio: false, collectionSlug: "rings" },
  { slug: "solis-pave-stacking-band", name: "Solis Pavé Stacking Band", price: 560, category: "Eternity Bands", image: "categories/Elegant Gold Wedding Ring Pair.png", studio: false, collectionSlug: "rings" },
  { slug: "marquise-petal-diamond-ring", name: "Marquise Petal Diamond Ring", price: 710, category: "Solitaire Rings", image: "lookbook/bloom/image-4.png", studio: false, collectionSlug: "rings" },
  { slug: "bloom-cluster-diamond-ring", name: "Bloom Cluster Diamond Ring", price: 800, category: "Cocktail Rings", image: "lookbook/bloom/image-14.png", studio: false, collectionSlug: "rings" },
  { slug: "petal-crown-cocktail-ring", name: "Petal Crown Cocktail Ring", price: 770, category: "Cocktail Rings", image: "lookbook/bloom/image-12.png", studio: false, collectionSlug: "rings" },
  { slug: "celeste-marquise-trio-ring", name: "Celeste Marquise Trio Ring", price: 640, category: "Toi Et Moi Rings", image: "lookbook/bloom/image-9.png", studio: false, collectionSlug: "rings" },
];

export const necklaceCatalog: CollectionProduct[] = [
  {
    slug: "aria-diamond-tennis-necklace",
    name: "Aria Diamond Tennis Necklace",
    price: 1280,
    category: "Tennis Necklaces",
    image: "megamenu/necklaces-tennis.jpg",
    studio: true,
    collectionSlug: "necklaces",
    jewelleryType: "necklace",
    specifications: {
      gross_weight: "5.65 gm",
      total_diamond_weight: "4.00 ct",
      center_stone_weight: "2.50 ct",
      diamond_color: "D / E / F / G..Z",
      diamond_count: 30,
      diamond_shape: "Round / Pear / Princess / Emerald / Radiant / Heart / Marquise / Cushion / Baguette",
      stone_setting: "Prong / Bezel / Pave / Halo / Hidden Halo / Cluster / Pressure / Micro Pave",
      necklace_length: "16 inches / 18 inches",
      necklace_width: "15 mm",
    },
  },
  { slug: "solstice-triple-layered-necklace", name: "Solstice Triple-Layered Necklace", price: 760, category: "Layered Necklaces", image: "megamenu/necklaces-layered.jpg", studio: true, collectionSlug: "necklaces" },
  { slug: "celeste-solitaire-pendant-necklace", name: "Celeste Solitaire Pendant Necklace", price: 620, category: "Solitaire Pendant Necklaces", image: "megamenu/necklaces-solitaire-pendant.jpg", studio: true, collectionSlug: "necklaces" },
  { slug: "atelier-pave-initial-pendant", name: "Atelier Pavé Initial Pendant", price: 440, category: "Initial Pendant Necklaces", image: "megamenu/necklaces-initial-pendant.jpg", studio: true, collectionSlug: "necklaces" },
  { slug: "verve-botanical-statement-necklace", name: "Verve Botanical Statement Necklace", price: 1420, category: "Statement Necklaces", image: "megamenu/necklaces-statement.jpg", studio: true, collectionSlug: "necklaces" },
  { slug: "lumiere-lattice-diamond-collar", name: "Lumière Lattice Diamond Collar", price: 1680, category: "Choker & Collar Necklaces", image: "megamenu/necklaces-choker.jpg", studio: true, collectionSlug: "necklaces" },
  { slug: "akoya-lustre-pearl-necklace", name: "Akoya Lustre Pearl Necklace", price: 580, category: "Pearl Necklaces", image: "megamenu/necklaces-pearl.jpg", studio: true, collectionSlug: "necklaces" },
  { slug: "noor-halo-diamond-mangalsutra", name: "Noor Halo Diamond Mangalsutra", price: 890, category: "Mangalsutra", image: "megamenu/necklaces-mangalsutra.jpg", studio: true, collectionSlug: "necklaces" },
  { slug: "starlight-gold-pendant-necklace", name: "Starlight Gold Pendant Necklace", price: 520, category: "Solitaire Pendant Necklaces", image: "categories/necklaces-poster.png", studio: false, collectionSlug: "necklaces" },
  { slug: "bloom-floral-diamond-necklace", name: "Bloom Floral Diamond Necklace", price: 940, category: "Solitaire Pendant Necklaces", image: "lookbook/bloom/image-1.png", studio: false, collectionSlug: "necklaces" },
  { slug: "marquise-petal-diamond-pendant", name: "Marquise Petal Diamond Pendant", price: 820, category: "Statement Necklaces", image: "lookbook/bloom/image-6.png", studio: false, collectionSlug: "necklaces" },
  { slug: "fleur-layered-diamond-necklace", name: "Fleur Layered Diamond Necklace", price: 1120, category: "Layered Necklaces", image: "lookbook/bloom/image-7.png", studio: false, collectionSlug: "necklaces" },
];

export const braceletCatalog: CollectionProduct[] = [
  {
    slug: "eternal-round-diamond-tennis-bracelet",
    name: "Eternal Round Diamond Tennis Bracelet",
    price: 1150,
    category: "Tennis Bracelets",
    image: "megamenu/bracelets-tennis.jpg",
    studio: true,
    collectionSlug: "bracelets",
    jewelleryType: "bracelet",
    specifications: {
      gross_weight: "10 gm",
      total_diamond_weight: "7 ct",
      center_stone_weight: "3 ct",
      diamond_color: "D / E / F / G..Z",
      diamond_count: 35,
      diamond_shape: "Round / Pear / Princess / Emerald / Radiant / Heart / Marquise / Cushion / Baguette",
      stone_setting: "Prong / Bezel / Pave / Halo / Hidden Halo / Cluster / Pressure / Micro Pave",
      bracelet_length: "7 inches",
      bracelet_width: "5 mm",
    },
  },
  { slug: "serene-twisted-gold-cuff", name: "Serene Twisted Gold Cuff", price: 680, category: "Cuff Bracelet / Bangles", image: "megamenu/bracelets-cuff.jpg", studio: true, collectionSlug: "bracelets" },
  { slug: "aurelia-curb-link-bracelet", name: "Aurelia Curb-Link Bracelet", price: 590, category: "Chain Bracelets", image: "megamenu/bracelets-chain.jpg", studio: true, collectionSlug: "bracelets" },
  { slug: "celestial-diamond-charm-bracelet", name: "Celestial Diamond Charm Bracelet", price: 640, category: "Charm Bracelets", image: "megamenu/bracelets-charm.jpg", studio: true, collectionSlug: "bracelets" },
  { slug: "verde-emerald-tennis-bracelet", name: "Verde Emerald Tennis Bracelet", price: 1420, category: "Tennis Bracelets", image: "collections/bracelet-emerald-tennis.jpg", studio: true, collectionSlug: "bracelets" },
  { slug: "blush-pave-hinged-bangle", name: "Blush Pavé Hinged Bangle", price: 860, category: "Cuff Bracelet / Bangles", image: "collections/bracelet-rose-pave-bangle.jpg", studio: true, collectionSlug: "bracelets" },
  { slug: "aura-halo-diamond-bracelet", name: "Aura Halo Diamond Bracelet", price: 1320, category: "Tennis Bracelets", image: "collections/antique-old-cut-jewelry-image.png", studio: false, collectionSlug: "bracelets" },
  { slug: "infinity-gold-chain-bracelet", name: "Infinity Gold Chain Bracelet", price: 480, category: "Charm Bracelets", image: "categories/bracelets-poster.png", studio: false, collectionSlug: "bracelets" },
  { slug: "obsidian-link-gold-bracelet", name: "Obsidian Link Gold Bracelet", price: 780, category: "Chain Bracelets", image: "categories/for-him-poster.png", studio: false, collectionSlug: "bracelets" },
  { slug: "bloom-floral-tennis-bracelet", name: "Bloom Floral Tennis Bracelet", price: 1240, category: "Tennis Bracelets", image: "lookbook/bloom/image-3.png", studio: false, collectionSlug: "bracelets" },
  { slug: "sculpted-gold-stack-bangles", name: "Sculpted Gold Stack Bangles", price: 960, category: "Cuff Bracelet / Bangles", image: "products/image02-stacked-bangles.png", studio: false, collectionSlug: "bracelets" },
  { slug: "solis-layered-gold-bracelet-trio", name: "Solis Layered Gold Bracelet Trio", price: 1080, category: "Chain Bracelets", image: "products/image01-gold-bracelets.png", studio: false, collectionSlug: "bracelets" },
];

export const earringCatalog: CollectionProduct[] = [
  {
    slug: "diamond-floral-stud-earrings",
    name: "Diamond Floral Stud Earrings",
    price: 300,
    category: "Stud Earrings",
    image: "megamenu/earrings-stud.jpg",
    studio: true,
    collectionSlug: "earrings",
    jewelleryType: "earring",
    specifications: {
      gross_weight: "3 gm",
      total_diamond_weight: "4 ct",
      center_stone_weight: "2 ct/each",
      diamond_color: "D / E / F / G..Z",
      diamond_count: 2,
      diamond_shape: "Round / Pear / Princess / Emerald / Radiant / Heart / Marquise / Cushion / Baguette",
      stone_setting: "Prong / Bezel / Pave / Halo / Hidden Halo / Cluster / Pressure / Micro Pave",
      earrings_length: "2 mm",
      earrings_width: "2.5 mm",
    },
  },
  { slug: "gold-huggie-hoop-earrings", name: "Gold Huggie Hoop Earrings", price: 350, category: "Hoops & Huggies Earrings", image: "megamenu/earrings-hoops.jpg", studio: true, collectionSlug: "earrings" },
  { slug: "teardrop-drop-earrings", name: "Teardrop Drop Earrings", price: 390, category: "Drop & Dangle Earrings", image: "megamenu/earrings-drop.jpg", studio: true, collectionSlug: "earrings" },
  { slug: "knot-statement-earrings", name: "Knot Statement Earrings", price: 430, category: "Cocktail & Statement Earrings", image: "megamenu/earrings-cocktail.jpg", studio: true, collectionSlug: "earrings" },
  { slug: "pearl-halo-stud-earrings", name: "Pearl Halo Stud Earrings", price: 330, category: "Stud Earrings", image: "products/image04-gold-earring.png", studio: false, collectionSlug: "earrings" },
  { slug: "bow-drop-earrings", name: "Bow Drop Earrings", price: 370, category: "Drop & Dangle Earrings", image: "lookbook/bloom/image-5.png", studio: false, collectionSlug: "earrings" },
  { slug: "diamond-huggie-earrings", name: "Diamond Huggie Earrings", price: 350, category: "Hoops & Huggies Earrings", image: "lookbook/bloom/image-8.png", studio: false, collectionSlug: "earrings" },
  { slug: "twisted-sculptural-gold-hoops", name: "Twisted Sculptural Gold Hoops", price: 380, category: "Hoops & Huggies Earrings", image: "categories/Sculptural Gold Twisted Hoops.png", studio: false, collectionSlug: "earrings" },
  { slug: "bloom-floral-diamond-studs", name: "Bloom Floral Diamond Studs", price: 410, category: "Stud Earrings", image: "lookbook/bloom/image-13.png", studio: false, collectionSlug: "earrings" },
  { slug: "marquise-cascade-drop-earrings", name: "Marquise Cascade Drop Earrings", price: 500, category: "Drop & Dangle Earrings", image: "lookbook/bloom/image-2.png", studio: false, collectionSlug: "earrings" },
  { slug: "pear-halo-drop-earrings", name: "Pear Halo Drop Earrings", price: 460, category: "Drop & Dangle Earrings", image: "lookbook/bloom/image-11.png", studio: false, collectionSlug: "earrings" },
  { slug: "sculpted-gold-oval-hoops", name: "Sculpted Gold Oval Hoops", price: 360, category: "Hoops & Huggies Earrings", image: "categories/earrings-poster.png", studio: false, collectionSlug: "earrings" },
];

export const forHimCatalog: CollectionProduct[] = [
  {
    slug: "sovereign-onyx-signet-ring",
    name: "Sovereign Onyx Signet Ring",
    price: 690,
    category: "Rings",
    image: "megamenu/him-rings.jpg",
    studio: true,
    collectionSlug: "for-him",
    jewelleryType: "ring",
    specifications: {
      gross_weight: "4.08 gm",
      total_diamond_weight: "5.06 ct",
      center_stone_weight: "3.00 ct",
      diamond_color: "D / E / F / G..Z",
      diamond_count: 45,
      diamond_shape: "Round / Pear / Princess / Emerald / Radiant / Heart / Marquise / Cushion / Baguette",
      stone_setting: "Prong / Bezel / Pave / Halo / Hidden Halo / Cluster / Pressure / Micro Pave",
      ring_width: "6.85 mm",
      ring_length: "21.05 mm",
    },
  },
  { slug: "valour-gold-dog-tag-chain", name: "Valour Gold Dog-Tag Chain", price: 880, category: "Chains & Pendants", image: "megamenu/him-chains-pendants.jpg", studio: true, collectionSlug: "for-him" },
  { slug: "monarch-gold-link-bracelet", name: "Monarch Gold Link Bracelet", price: 940, category: "Bracelets", image: "megamenu/him-bracelets.jpg", studio: true, collectionSlug: "for-him" },
  { slug: "meridian-gold-dress-watch", name: "Meridian Gold Dress Watch", price: 2450, category: "Watches", image: "megamenu/him-watches.jpg", studio: true, collectionSlug: "for-him" },
  { slug: "botanica-gold-lapel-brooch", name: "Botanica Gold Lapel Brooch", price: 560, category: "Brooches", image: "megamenu/him-brooches.jpg", studio: true, collectionSlug: "for-him" },
  { slug: "obsidian-bevel-cufflinks", name: "Obsidian Bevel Cufflinks", price: 520, category: "Cufflinks", image: "megamenu/him-cufflinks.jpg", studio: true, collectionSlug: "for-him" },
  { slug: "tuxedo-onyx-shirt-studs-set", name: "Tuxedo Onyx Shirt Studs Set", price: 490, category: "Shirt Studs & Pins", image: "megamenu/him-shirt-studs.jpg", studio: true, collectionSlug: "for-him" },
  { slug: "atelier-gold-wedding-band-duo", name: "Atelier Gold Band Duo", price: 1120, category: "Rings", image: "categories/Elegant Gold Wedding Ring Pair.png", studio: false, collectionSlug: "for-him" },
  { slug: "nocturne-onyx-bar-bracelet", name: "Nocturne Onyx Bar Bracelet", price: 820, category: "Bracelets", image: "categories/for-him-poster.png", studio: false, collectionSlug: "for-him" },
  { slug: "imperial-heavy-curb-bracelet", name: "Imperial Heavy Curb Bracelet", price: 980, category: "Bracelets", image: "megamenu/bracelets-chain.jpg", studio: true, collectionSlug: "for-him" },
];

export const collectionCatalogs: Record<CollectionSlug, CollectionProduct[]> = {
  rings: ringCatalog,
  necklaces: necklaceCatalog,
  bracelets: braceletCatalog,
  earrings: earringCatalog,
  "for-him": forHimCatalog,
};

export const collectionLabels: Record<CollectionSlug, string> = {
  rings: "Rings",
  necklaces: "Necklaces",
  bracelets: "Bracelets",
  earrings: "Earrings",
  "for-him": "For Him",
};

export const collectionMetadata: Record<CollectionSlug, { title: string; description: string }> = {
  rings: {
    title: "Fine Rings | OHIRAA",
    description: "18K gold solitaires, eternity bands, and sculptural statement rings adorned with conflict-free diamonds.",
  },
  necklaces: {
    title: "Fine Necklaces | OHIRAA",
    description: "Tennis necklaces, delicate layered chains, solitaire pendants, collars, and heritage mangalsutras crafted in 18K gold.",
  },
  bracelets: {
    title: "Fine Bracelets | OHIRAA",
    description: "Diamond tennis bracelets, sculptural gold cuffs, chain links, and charm bracelets designed to stack or shine solo.",
  },
  earrings: {
    title: "Fine Earrings | OHIRAA",
    description: "Sculptural 18K gold hoops, luminous diamond studs, and delicate drops designed for effortless poise.",
  },
  "for-him": {
    title: "For Him | OHIRAA",
    description: "Architectural signet rings, heavyweight gold chains, cufflinks, watches, and fine accents tailored for him.",
  },
};

export const allCollectionProducts: CollectionProduct[] = [
  ...ringCatalog,
  ...necklaceCatalog,
  ...braceletCatalog,
  ...earringCatalog,
  ...forHimCatalog,
];

export type BreadcrumbItem = {
  name: string;
  path: string;
};

export function findExactProductBySlug(slug: string): CollectionProduct | undefined {
  return allCollectionProducts.find((item) => item.slug === slug);
}

export function findProductBySlug(slug?: string): CollectionProduct {
  if (!slug) return ringCatalog[0];
  return findExactProductBySlug(slug) ?? ringCatalog[0];
}

export function getProductPrimaryHierarchy(product: CollectionProduct): {
  categorySlug?: CollectionSlug;
  categoryLabel?: string;
  subcategorySlug?: string;
  subcategoryLabel?: string;
} {
  const candidateCategory = product.primaryCategory ?? product.collectionSlug;
  if (!candidateCategory || !isCollectionSlug(candidateCategory)) {
    return {};
  }

  const categoryLabel = collectionLabels[candidateCategory];

  if (product.primarySubcategory) {
    const exactSubLabel = getSubcategoryLabel(candidateCategory, product.primarySubcategory);
    if (exactSubLabel) {
      return {
        categorySlug: candidateCategory,
        categoryLabel,
        subcategorySlug: product.primarySubcategory,
        subcategoryLabel: exactSubLabel,
      };
    }
    return {
      categorySlug: candidateCategory,
      categoryLabel,
    };
  }

  const resolvedSubSlug = resolveSubcategorySlug(candidateCategory, product.category);
  const resolvedSubLabel = resolvedSubSlug
    ? getSubcategoryLabel(candidateCategory, resolvedSubSlug)
    : undefined;

  if (resolvedSubSlug && resolvedSubLabel) {
    return {
      categorySlug: candidateCategory,
      categoryLabel,
      subcategorySlug: resolvedSubSlug,
      subcategoryLabel: resolvedSubLabel,
    };
  }

  return {
    categorySlug: candidateCategory,
    categoryLabel,
  };
}

export function resolveProductJewelleryType(
  product: CollectionProduct,
): JewelleryType | undefined {
  if (product.jewelleryType) return product.jewelleryType;
  const { categorySlug, subcategorySlug } = getProductPrimaryHierarchy(product);
  return resolveJewelleryTypeFromHierarchy(categorySlug, subcategorySlug);
}

/**
 * Fixed product breadcrumb driven strictly by the product's primary category
 * and primary subcategory (never referrer, browsing history, or query params).
 */
export function getProductBreadcrumbItems(product: CollectionProduct): BreadcrumbItem[] {
  const items: BreadcrumbItem[] = [{ name: "Home", path: "/" }];
  const { categorySlug, categoryLabel, subcategorySlug, subcategoryLabel } =
    getProductPrimaryHierarchy(product);

  if (categorySlug && categoryLabel) {
    items.push({ name: categoryLabel, path: getCategoryHref(categorySlug) });
    if (subcategorySlug && subcategoryLabel) {
      items.push({
        name: subcategoryLabel,
        path: getSubcategoryHref(categorySlug, subcategorySlug),
      });
    }
  }

  items.push({ name: product.name, path: getProductHref(product.slug) });
  return items;
}
