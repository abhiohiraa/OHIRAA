import type { CollectionProduct, CollectionSlug } from "./collection-catalogs";
import { getProductLookbookCollections } from "./lookbook-collections";
import type { ProductAttributeKey } from "./product-attributes";

export type FilterDisplayStyle =
  | "list"
  | "swatch-list"
  | "shape-grid"
  | "gemstone-grid"
  | "pill-grid"
  | "price-range";

export type FilterDataType = "enum" | "price_range";

export type FilterOptionConfig = {
  value: string;
  label: string;
  displayOrder: number;
  swatch?: string;
};

export type ResolvedFilterGroup = {
  key: string;
  title: string;
  dataType: FilterDataType;
  displayStyle: FilterDisplayStyle;
  productSpecKey: ProductAttributeKey | "price" | null;
  options: FilterOptionConfig[];
  source: "subcategory" | "common";
  displayOrder: number;
  isInherited?: boolean;
};

export type PriceRangeValue = {
  min: number;
  max: number;
};

export type CoreFilterCategorySlug = "rings" | "earrings" | "necklaces" | "bracelets";

/**
 * Exact shortlisted sub-category filter options from
 * "Filter Attribute final.xlsx" (rows 15-18).
 */
export const SUBCATEGORY_FILTER_OPTIONS: Record<CoreFilterCategorySlug, FilterOptionConfig[]> = {
  rings: [
    { value: "engagement", label: "Engagement", displayOrder: 10 },
    { value: "halo", label: "Halo", displayOrder: 20 },
    { value: "eternity", label: "Eternity", displayOrder: 30 },
    { value: "fashion", label: "Fashion", displayOrder: 40 },
    { value: "toi-et-moi", label: "Toi et Moi", displayOrder: 50 },
    { value: "cocktail", label: "Cocktail", displayOrder: 60 },
  ],
  earrings: [
    { value: "stud", label: "Stud", displayOrder: 10 },
    { value: "hoop-and-huggie", label: "Hoop & Huggie", displayOrder: 20 },
    { value: "drop", label: "Drop", displayOrder: 30 },
    { value: "dangle", label: "Dangle", displayOrder: 40 },
    { value: "cocktail", label: "Cocktail", displayOrder: 50 },
    { value: "statement", label: "Statement", displayOrder: 60 },
  ],
  necklaces: [
    { value: "tennis", label: "Tennis", displayOrder: 10 },
    { value: "layered", label: "Layered", displayOrder: 20 },
    { value: "pendants", label: "Pendants", displayOrder: 30 },
    { value: "statement", label: "Statement", displayOrder: 40 },
    { value: "pearl", label: "Pearl", displayOrder: 50 },
    { value: "mangalsutra", label: "Mangalsutra", displayOrder: 60 },
  ],
  bracelets: [
    { value: "tennis", label: "Tennis", displayOrder: 10 },
    { value: "cuff", label: "Cuff", displayOrder: 20 },
    { value: "bangle", label: "Bangle", displayOrder: 30 },
    { value: "chain", label: "Chain", displayOrder: 40 },
    { value: "charm", label: "Charm", displayOrder: 50 },
    { value: "cuban", label: "Cuban", displayOrder: 60 },
  ],
};

/**
 * Exact shortlisted filter attributes from "Filter Attribute final.xlsx" (rows 1-13).
 * Price is rendered as a dual-handle range slider with min/max inputs.
 */
export const SHORTLISTED_COMMON_FILTERS: ResolvedFilterGroup[] = [
  {
    key: "metalColor",
    title: "Metal Color",
    dataType: "enum",
    displayStyle: "swatch-list",
    productSpecKey: "metal_color",
    source: "common",
    displayOrder: 10,
    options: [
      { value: "rose-gold", label: "Rose Gold", displayOrder: 10, swatch: "#d49a86" },
      { value: "white-gold", label: "White Gold", displayOrder: 20, swatch: "#dedbd5" },
      { value: "yellow-gold", label: "Yellow Gold", displayOrder: 30, swatch: "#d6ad55" },
    ],
  },
  {
    key: "metalPurity",
    title: "Metal Purity",
    dataType: "enum",
    displayStyle: "pill-grid",
    productSpecKey: "metal_purity",
    source: "common",
    displayOrder: 20,
    options: [
      { value: "9k", label: "9K", displayOrder: 10 },
      { value: "10k", label: "10K", displayOrder: 20 },
      { value: "14k", label: "14K", displayOrder: 30 },
      { value: "18k", label: "18K", displayOrder: 40 },
    ],
  },
  {
    key: "diamondShape",
    title: "Diamond Shape",
    dataType: "enum",
    displayStyle: "shape-grid",
    productSpecKey: "diamond_shape",
    source: "common",
    displayOrder: 30,
    options: [
      { value: "round", label: "Round", displayOrder: 10 },
      { value: "pear", label: "Pear", displayOrder: 20 },
      { value: "princess", label: "Princess", displayOrder: 30 },
      { value: "emerald", label: "Emerald", displayOrder: 40 },
      { value: "radiant", label: "Radiant", displayOrder: 50 },
      { value: "heart", label: "Heart", displayOrder: 60 },
      { value: "marquise", label: "Marquise", displayOrder: 70 },
      { value: "cushion", label: "Cushion", displayOrder: 80 },
      { value: "baguette", label: "Baguette", displayOrder: 90 },
    ],
  },
  {
    key: "diamondColor",
    title: "Diamond Color",
    dataType: "enum",
    displayStyle: "pill-grid",
    productSpecKey: "diamond_color",
    source: "common",
    displayOrder: 40,
    options: [
      { value: "d", label: "D", displayOrder: 10 },
      { value: "e", label: "E", displayOrder: 20 },
      { value: "f", label: "F", displayOrder: 30 },
      { value: "g", label: "G", displayOrder: 40 },
    ],
  },
  {
    key: "fancyDiamondColor",
    title: "Fancy Diamond Color",
    dataType: "enum",
    displayStyle: "swatch-list",
    productSpecKey: null,
    source: "common",
    displayOrder: 50,
    options: [
      { value: "yellow", label: "Yellow", displayOrder: 10, swatch: "#f0cf65" },
      { value: "pink", label: "Pink", displayOrder: 20, swatch: "#eab0c2" },
      { value: "blue", label: "Blue", displayOrder: 30, swatch: "#7eaed9" },
      { value: "green", label: "Green", displayOrder: 40, swatch: "#7db892" },
      { value: "champagne", label: "Champagne", displayOrder: 50, swatch: "#d9b99b" },
      { value: "brown", label: "Brown", displayOrder: 60, swatch: "#8a6246" },
      { value: "black", label: "Black", displayOrder: 70, swatch: "#262323" },
    ],
  },
  {
    key: "diamondClarity",
    title: "Diamond Clarity",
    dataType: "enum",
    displayStyle: "pill-grid",
    productSpecKey: "diamond_clarity",
    source: "common",
    displayOrder: 60,
    options: [
      { value: "vvs", label: "VVS", displayOrder: 10 },
      { value: "vs", label: "VS", displayOrder: 20 },
    ],
  },
  {
    key: "price",
    title: "Price",
    dataType: "price_range",
    displayStyle: "price-range",
    productSpecKey: "price",
    source: "common",
    displayOrder: 70,
    options: [],
  },
  {
    key: "colorIntensity",
    title: "Color Intensity",
    dataType: "enum",
    displayStyle: "list",
    productSpecKey: null,
    source: "common",
    displayOrder: 80,
    options: [
      { value: "fancy-light", label: "Fancy Light", displayOrder: 10 },
      { value: "fancy", label: "Fancy", displayOrder: 20 },
      { value: "fancy-intense", label: "Fancy Intense", displayOrder: 30 },
      { value: "fancy-vivid", label: "Fancy Vivid", displayOrder: 40 },
      { value: "fancy-deep", label: "Fancy Deep", displayOrder: 50 },
      { value: "fancy-dark", label: "Fancy Dark", displayOrder: 60 },
    ],
  },
  {
    key: "gemstoneType",
    title: "Gemstone Type",
    dataType: "enum",
    displayStyle: "gemstone-grid",
    productSpecKey: null,
    source: "common",
    displayOrder: 90,
    options: [
      { value: "sapphire", label: "Sapphire", displayOrder: 10 },
      { value: "ruby", label: "Ruby", displayOrder: 20 },
      { value: "emerald", label: "Emerald", displayOrder: 30 },
      { value: "amethyst", label: "Amethyst", displayOrder: 40 },
      { value: "aquamarine", label: "Aquamarine", displayOrder: 50 },
      { value: "morganite", label: "Morganite", displayOrder: 60 },
      { value: "tanzanite", label: "Tanzanite", displayOrder: 70 },
      { value: "topaz", label: "Topaz", displayOrder: 80 },
      { value: "garnet", label: "Garnet", displayOrder: 90 },
      { value: "peridot", label: "Peridot", displayOrder: 100 },
    ],
  },
  {
    key: "gemstoneShape",
    title: "Gemstone Shape",
    dataType: "enum",
    displayStyle: "shape-grid",
    productSpecKey: null,
    source: "common",
    displayOrder: 100,
    options: [
      { value: "round", label: "Round", displayOrder: 10 },
      { value: "oval", label: "Oval", displayOrder: 20 },
      { value: "pear", label: "Pear", displayOrder: 30 },
      { value: "princess", label: "Princess", displayOrder: 40 },
      { value: "emerald", label: "Emerald", displayOrder: 50 },
      { value: "cushion", label: "Cushion", displayOrder: 60 },
      { value: "marquise", label: "Marquise", displayOrder: 70 },
      { value: "heart", label: "Heart", displayOrder: 80 },
      { value: "radiant", label: "Radiant", displayOrder: 90 },
    ],
  },
  {
    key: "stoneSetting",
    title: "Stone Setting",
    dataType: "enum",
    displayStyle: "list",
    productSpecKey: "stone_setting",
    source: "common",
    displayOrder: 110,
    options: [
      { value: "prong", label: "Prong", displayOrder: 10 },
      { value: "bezel", label: "Bezel", displayOrder: 20 },
      { value: "pave", label: "Pavé", displayOrder: 30 },
      { value: "channel", label: "Channel", displayOrder: 40 },
      { value: "flush", label: "Flush", displayOrder: 50 },
      { value: "shared-prong", label: "Shared Prong", displayOrder: 60 },
      { value: "bar", label: "Bar", displayOrder: 70 },
      { value: "halo", label: "Halo", displayOrder: 80 },
      { value: "hidden-halo", label: "Hidden Halo", displayOrder: 90 },
      { value: "cluster", label: "Cluster", displayOrder: 100 },
      { value: "pressure", label: "Pressure", displayOrder: 110 },
      { value: "micro-pave", label: "Micro Pavé", displayOrder: 120 },
    ],
  },
  {
    key: "collection",
    title: "Collection",
    dataType: "enum",
    displayStyle: "pill-grid",
    productSpecKey: null,
    source: "common",
    displayOrder: 120,
    options: [
      { value: "bloom", label: "BLOOM", displayOrder: 10 },
      { value: "grace", label: "GRACE", displayOrder: 20 },
      { value: "amore", label: "AMORE", displayOrder: 30 },
    ],
  },
];

export function isCoreFilterCategory(slug: CollectionSlug): slug is CoreFilterCategorySlug {
  return slug in SUBCATEGORY_FILTER_OPTIONS;
}

/**
 * Lookup map of the exact shortlisted attributes from "Filter Attribute final.xlsx".
 */
export const FILTER_ATTRIBUTES: Record<
  string,
  { key: string; label: string; dataType: FilterDataType; productSpecKey: ProductAttributeKey | "price" | null }
> = Object.fromEntries(
  SHORTLISTED_COMMON_FILTERS.map((group) => [
    group.key,
    {
      key: group.key,
      label: group.title,
      dataType: group.dataType,
      productSpecKey: group.productSpecKey,
    },
  ]),
);

/**
 * Compatibility helper for admin workspace / taxonomy screens so they reflect
 * the exact same shortlisted filter attributes.
 */
export function resolveFiltersForRoute(
  categorySlug: CollectionSlug,
  subcategorySlug?: string | null,
): ResolvedFilterGroup[] {
  const isSubcategoryPage = Boolean(subcategorySlug && subcategorySlug !== "all");
  return resolveFiltersForCollection(categorySlug, { isSubcategoryPage }).map((group) => ({
    ...group,
    isInherited: isSubcategoryPage && group.source === "common",
  }));
}

/**
 * Resolve the exact shortlisted filter groups for any collection page.
 * Curated collections (Best Sellers, Special Offers, Lookbook edits) receive
 * their category list as Sub Category options plus the exact 12 shortlisted filters.
 */
export function resolveFiltersForCollection(
  collectionSlug: CollectionSlug,
  options?: {
    isCurated?: boolean;
    isSubcategoryPage?: boolean;
    fallbackCategories?: string[];
  },
): ResolvedFilterGroup[] {
  const groups: ResolvedFilterGroup[] = [];

  if (!options?.isSubcategoryPage) {
    let subOptions: FilterOptionConfig[] = [];
    if (options?.isCurated && options.fallbackCategories?.length) {
      subOptions = options.fallbackCategories
        .filter((cat) => cat !== "All")
        .map((label, idx) => ({
          value: normalizeToken(label),
          label,
          displayOrder: (idx + 1) * 10,
        }));
    } else if (isCoreFilterCategory(collectionSlug)) {
      subOptions = SUBCATEGORY_FILTER_OPTIONS[collectionSlug];
    } else if (options?.fallbackCategories?.length) {
      subOptions = options.fallbackCategories
        .filter((cat) => cat !== "All")
        .map((label, idx) => ({
          value: normalizeToken(label),
          label,
          displayOrder: (idx + 1) * 10,
        }));
    }

    if (subOptions.length > 0) {
      groups.push({
        key: "subCategory",
        title: options?.isCurated ? "Category" : "Sub Category",
        dataType: "enum",
        displayStyle: "list",
        productSpecKey: null,
        source: "subcategory",
        displayOrder: 0,
        options: subOptions,
      });
    }
  }

  return [...groups, ...SHORTLISTED_COMMON_FILTERS];
}

export function normalizeToken(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^-|-$/g, "");
}

function splitSpecList(raw: string | number | null | undefined): string[] {
  if (raw === null || raw === undefined) return [];
  if (typeof raw === "number") return [String(raw)];
  return raw
    .split(/[\/,]/)
    .map((item) => item.replace(/\.\.+/g, "").trim())
    .filter(Boolean);
}

/**
 * Derive accurate shortlisted sub-category tokens from a product's actual
 * catalog category, subcategory slug, name, and explicit attributes.
 */
function getProductSubCategoryTokens(
  product: CollectionProduct,
  options?: { isCurated?: boolean },
): string[] {
  const explicit = product.attributes?.subCategory;
  if (explicit && explicit.length > 0) {
    return explicit.map(normalizeToken);
  }

  if (options?.isCurated) {
    const slug = product.primaryCategory ?? product.collectionSlug;
    return slug ? [normalizeToken(slug)] : [];
  }

  const catSlug = product.primaryCategory ?? product.collectionSlug;
  const normCategory = product.category.toLowerCase();
  const normName = product.name.toLowerCase();
  const normSub = (product.primarySubcategory ?? "").toLowerCase();
  const tokens = new Set<string>();

  if (catSlug === "rings") {
    if (normCategory.includes("solitaire") || normCategory.includes("engagement") || normSub.includes("solitaire") || normSub.includes("engagement")) {
      tokens.add("engagement");
    }
    if (normCategory.includes("halo") || normSub.includes("halo") || normName.includes("halo")) {
      tokens.add("halo");
    }
    if (normCategory.includes("eternity") || normSub.includes("eternity")) {
      tokens.add("eternity");
    }
    if (normCategory.includes("fashion") || normSub.includes("fashion")) {
      tokens.add("fashion");
    }
    if (normCategory.includes("toi et moi") || normSub.includes("toi-et-moi")) {
      tokens.add("toi-et-moi");
    }
    if (normCategory.includes("cocktail") || normSub.includes("cocktail")) {
      tokens.add("cocktail");
    }
  } else if (catSlug === "earrings") {
    if (normCategory.includes("stud") || normSub.includes("stud")) {
      tokens.add("stud");
    }
    if (normCategory.includes("hoop") || normCategory.includes("huggie") || normSub.includes("hoop") || normSub.includes("huggie")) {
      tokens.add("hoop-and-huggie");
    }
    if (normName.includes("drop") || (normCategory.includes("drop") && !normName.includes("dangle"))) {
      tokens.add("drop");
    }
    if (normName.includes("dangle") || (normCategory.includes("dangle") && !normName.includes("drop"))) {
      tokens.add("dangle");
    }
    if (normName.includes("cocktail") || (normCategory.includes("cocktail") && !normName.includes("statement"))) {
      tokens.add("cocktail");
    }
    if (normName.includes("statement") || (normCategory.includes("statement") && !normName.includes("cocktail"))) {
      tokens.add("statement");
    }
  } else if (catSlug === "necklaces") {
    if (normCategory.includes("tennis") || normSub.includes("tennis")) {
      tokens.add("tennis");
    }
    if (normCategory.includes("layered") || normSub.includes("layered")) {
      tokens.add("layered");
    }
    if (normCategory.includes("pendant") || normSub.includes("pendant") || normName.includes("pendant")) {
      tokens.add("pendants");
    }
    if (normCategory.includes("statement") || normSub.includes("statement")) {
      tokens.add("statement");
    }
    if (normCategory.includes("pearl") || normSub.includes("pearl")) {
      tokens.add("pearl");
    }
    if (normCategory.includes("mangalsutra") || normSub.includes("mangalsutra")) {
      tokens.add("mangalsutra");
    }
  } else if (catSlug === "bracelets") {
    if (normCategory.includes("tennis") || normSub.includes("tennis")) {
      tokens.add("tennis");
    }
    if (normName.includes("cuff") || (normCategory.includes("cuff") && !normName.includes("bangle"))) {
      tokens.add("cuff");
    }
    if (normName.includes("bangle") || (normCategory.includes("bangle") && !normName.includes("cuff"))) {
      tokens.add("bangle");
    }
    if (normCategory.includes("chain") || normSub.includes("chain")) {
      tokens.add("chain");
    }
    if (normCategory.includes("charm") || normSub.includes("charm")) {
      tokens.add("charm");
    }
    if (normCategory.includes("cuban") || normSub.includes("cuban") || normName.includes("cuban")) {
      tokens.add("cuban");
    }
  } else {
    tokens.add(normalizeToken(product.category));
  }

  return Array.from(tokens);
}

function getProductStringValues(
  product: CollectionProduct,
  group: ResolvedFilterGroup,
  options?: { isCurated?: boolean },
): string[] {
  if (group.key === "subCategory") {
    return getProductSubCategoryTokens(product, options);
  }

  const explicit = product.attributes?.[group.key];
  if (explicit && explicit.length > 0) return explicit;

  const specs = product.specifications;
  const variants = product.variantOptions;

  switch (group.key) {
    case "collection":
      return getProductLookbookCollections(product.slug);
    case "metalColor":
      if (variants?.metalColors?.length) return variants.metalColors;
      return splitSpecList(specs?.metal_color);
    case "metalPurity":
      if (variants?.metalPurities?.length) return variants.metalPurities;
      return splitSpecList(specs?.metal_purity);
    case "diamondClarity":
      if (variants?.diamondClarities?.length) return variants.diamondClarities;
      return splitSpecList(specs?.diamond_clarity);
    case "diamondColor": {
      const tokens = splitSpecList(specs?.diamond_color);
      return tokens.flatMap((t) => (t.toUpperCase().startsWith("G") ? ["G"] : [t]));
    }
    case "diamondShape":
      return splitSpecList(specs?.diamond_shape);
    case "stoneSetting":
      return splitSpecList(specs?.stone_setting);
    default:
      if (group.productSpecKey && group.productSpecKey !== "price") {
        return splitSpecList(specs?.[group.productSpecKey]);
      }
      return [];
  }
}

export function computePriceBounds(products: CollectionProduct[]): PriceRangeValue {
  const prices = products
    .map((p) => p.price)
    .filter((price): price is number => typeof price === "number" && Number.isFinite(price));
  if (prices.length === 0) return { min: 0, max: 5000 };
  const rawMin = Math.floor(Math.min(...prices));
  const rawMax = Math.ceil(Math.max(...prices));
  if (rawMin === rawMax) return { min: Math.max(0, rawMin - 100), max: rawMax + 100 };
  return { min: rawMin, max: rawMax };
}

export function isPriceRangeActive(
  range: PriceRangeValue | null | undefined,
  bounds: PriceRangeValue,
): boolean {
  if (!range) return false;
  return range.min > bounds.min || range.max < bounds.max;
}

export function formatCurrencyExact(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function productMatchesFilterGroup(
  product: CollectionProduct,
  group: ResolvedFilterGroup,
  selectedOptionValues: string[],
  options?: { isCurated?: boolean },
): boolean {
  if (group.dataType === "price_range") return true;
  if (selectedOptionValues.length === 0) return true;

  const selectedOptions = group.options.filter((opt) => selectedOptionValues.includes(opt.value));
  if (selectedOptions.length === 0) return true;

  const productValues = getProductStringValues(product, group, options);
  if (productValues.length === 0) return false;

  const normalizedProductValues = new Set(productValues.map(normalizeToken));
  return selectedOptions.some((opt) => {
    const optNorm = normalizeToken(opt.label);
    const valNorm = normalizeToken(opt.value);
    if (normalizedProductValues.has(optNorm) || normalizedProductValues.has(valNorm)) return true;

    if (group.key === "metalPurity") {
      const strippedOpt = optNorm.replace(/kt?$/, "k");
      for (const pv of normalizedProductValues) {
        if (pv.replace(/kt?$/, "k") === strippedOpt) return true;
      }
    }
    if (group.key === "diamondClarity") {
      for (const pv of normalizedProductValues) {
        if (pv.startsWith(optNorm)) return true;
      }
    }
    return false;
  });
}

export function productMatchesPriceRange(
  product: CollectionProduct,
  range: PriceRangeValue | null | undefined,
  bounds: PriceRangeValue,
): boolean {
  if (!isPriceRangeActive(range, bounds) || !range) return true;
  if (typeof product.price !== "number" || !Number.isFinite(product.price)) return false;
  return product.price >= range.min && product.price <= range.max;
}

export function productMatchesAllFilters(
  product: CollectionProduct,
  groups: ResolvedFilterGroup[],
  selectedFilters: Record<string, string[]>,
  priceRange: PriceRangeValue | null,
  priceBounds: PriceRangeValue,
  options?: { isCurated?: boolean },
): boolean {
  if (!productMatchesPriceRange(product, priceRange, priceBounds)) return false;
  return groups.every((group) => {
    if (group.dataType === "price_range") return true;
    const selected = selectedFilters[group.key];
    if (!selected || selected.length === 0) return true;
    return productMatchesFilterGroup(product, group, selected, options);
  });
}

export function countProductsForOption(
  products: CollectionProduct[],
  group: ResolvedFilterGroup,
  optionValue: string,
  options?: { isCurated?: boolean },
): number {
  let count = 0;
  for (const product of products) {
    if (productMatchesFilterGroup(product, group, [optionValue], options)) {
      count += 1;
    }
  }
  return count;
}

export function parseFilterSearchParams(
  search: string,
  groups: ResolvedFilterGroup[],
  priceBounds: PriceRangeValue,
): {
  selectedAttributes: Record<string, string[]>;
  priceRange: PriceRangeValue | null;
} {
  const params = new URLSearchParams(search);
  const selectedAttributes: Record<string, string[]> = {};

  for (const group of groups) {
    if (group.dataType === "price_range") continue;
    const raw = params.get(group.key);
    if (!raw) continue;
    const validSet = new Set(group.options.map((o) => o.value));
    const values = raw
      .split(",")
      .map((v) => v.trim())
      .filter((v, idx, arr) => validSet.has(v) && arr.indexOf(v) === idx);
    if (values.length > 0) {
      selectedAttributes[group.key] = values;
    }
  }

  let priceRange: PriceRangeValue | null = null;
  const rawMin = params.get("minPrice");
  const rawMax = params.get("maxPrice");
  if (rawMin !== null || rawMax !== null) {
    const parsedMin = rawMin !== null ? Number.parseFloat(rawMin) : priceBounds.min;
    const parsedMax = rawMax !== null ? Number.parseFloat(rawMax) : priceBounds.max;
    const safeMin = Number.isFinite(parsedMin)
      ? Math.max(priceBounds.min, Math.min(priceBounds.max, parsedMin))
      : priceBounds.min;
    const safeMax = Number.isFinite(parsedMax)
      ? Math.max(safeMin, Math.min(priceBounds.max, parsedMax))
      : priceBounds.max;
    if (safeMin > priceBounds.min || safeMax < priceBounds.max) {
      priceRange = { min: safeMin, max: safeMax };
    }
  }

  return { selectedAttributes, priceRange };
}

export function countActiveFilterSelections(
  selected: Record<string, string[]>,
  priceRange: PriceRangeValue | null,
  priceBounds: PriceRangeValue,
): number {
  const attrCount = Object.values(selected).reduce((sum, list) => sum + list.length, 0);
  return attrCount + (isPriceRangeActive(priceRange, priceBounds) ? 1 : 0);
}
