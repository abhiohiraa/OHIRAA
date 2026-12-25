import type { CollectionSlug } from "./collection-catalogs";

export const SITE_URL = "https://ohiraa.com";

export const COLLECTION_SLUGS = [
  "rings",
  "necklaces",
  "bracelets",
  "earrings",
  "for-him",
] as const satisfies readonly CollectionSlug[];

export const subcategoryRouteOverrides: Partial<Record<CollectionSlug, Record<string, string>>> = {
  rings: { "cocktail-rings": "Cocktail Rings" },
  bracelets: { "cuff-bracelet-bangles": "Cuff Bracelet / Bangles" },
  earrings: {
    "hoops-huggies-earrings": "Hoops & Huggies Earrings",
    "drop-dangle-earrings": "Drop & Dangle Earrings",
    "cocktail-statement-earrings": "Cocktail & Statement Earrings",
  },
  "for-him": {
    "chains-pendants": "Chains & Pendants",
    "shirt-studs-pins": "Shirt Studs & Pins",
  },
};

export const subcategoryCatalogCategories: Record<CollectionSlug, Record<string, string>> = {
  rings: {
    "solitaire-rings": "Solitaire Rings",
    "eternity-bands": "Eternity Bands",
    "fashion-rings": "Fashion Rings",
    "toi-et-moi-rings": "Toi Et Moi Rings",
    "cocktail-rings": "Cocktail Rings",
  },
  necklaces: {
    "tennis-necklaces": "Tennis Necklaces",
    "layered-necklaces": "Layered Necklaces",
    "solitaire-pendant-necklaces": "Solitaire Pendant Necklaces",
    "initial-pendant-necklaces": "Initial Pendant Necklaces",
    "statement-necklaces": "Statement Necklaces",
    "choker-and-collar-necklaces": "Choker & Collar Necklaces",
    "pearl-necklaces": "Pearl Necklaces",
    mangalsutra: "Mangalsutra",
  },
  bracelets: {
    "tennis-bracelets": "Tennis Bracelets",
    "cuff-bracelet-bangles": "Cuff Bracelet / Bangles",
    "chain-bracelets": "Chain Bracelets",
    "charm-bracelets": "Charm Bracelets",
  },
  earrings: {
    "stud-earrings": "Stud Earrings",
    "hoops-huggies-earrings": "Hoops & Huggies Earrings",
    "drop-dangle-earrings": "Drop & Dangle Earrings",
    "cocktail-statement-earrings": "Cocktail & Statement Earrings",
  },
  "for-him": {
    rings: "Rings",
    "chains-pendants": "Chains & Pendants",
    bracelets: "Bracelets",
    watches: "Watches",
    brooches: "Brooches",
    cufflinks: "Cufflinks",
    "shirt-studs-pins": "Shirt Studs & Pins",
  },
};

export const legacySubcategoryAliases: Partial<Record<CollectionSlug, Record<string, string>>> = {
  bracelets: {
    "cuff-bracelet-/-bangles": "cuff-bracelet-bangles",
    "cuff-bracelet-and-bangles": "cuff-bracelet-bangles",
    "cuff-bracelet-bangle": "cuff-bracelet-bangles",
  },
  earrings: {
    "hoops-and-huggies-earrings": "hoops-huggies-earrings",
    "drop-and-dangle-earrings": "drop-dangle-earrings",
    "cocktail-and-statement-earrings": "cocktail-statement-earrings",
  },
  "for-him": {
    "chains-and-pendants": "chains-pendants",
    "shirt-studs-and-pins": "shirt-studs-pins",
    "rings-for-him": "rings",
    "bracelets-for-him": "bracelets",
  },
};

export function isCollectionSlug(value: string): value is CollectionSlug {
  return value in subcategoryCatalogCategories;
}

function normalizeSlugToken(value: string): string {
  try {
    return decodeURIComponent(value)
      .trim()
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  } catch {
    return value
      .trim()
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }
}

export function getCategoryHref(categorySlug: CollectionSlug): string {
  return `/${categorySlug}`;
}

export function getSubcategoryLabel(categorySlug: CollectionSlug, subcategorySlug: string): string | undefined {
  return subcategoryCatalogCategories[categorySlug][subcategorySlug];
}

export function getSubcategorySlugByLabel(categorySlug: CollectionSlug, label: string): string | undefined {
  const normalizedTarget = label.trim().toLowerCase();
  const entries = Object.entries(subcategoryCatalogCategories[categorySlug]);
  const exact = entries.find(([, entryLabel]) => entryLabel.toLowerCase() === normalizedTarget);
  return exact?.[0];
}

export function resolveSubcategorySlug(categorySlug: CollectionSlug, rawParam?: string): string | undefined {
  if (!rawParam) return undefined;
  let decoded = rawParam;
  try {
    decoded = decodeURIComponent(rawParam);
  } catch {
    decoded = rawParam;
  }
  const trimmed = decoded.trim().toLowerCase();
  if (!trimmed || trimmed === "all") return undefined;

  const map = subcategoryCatalogCategories[categorySlug];

  // 1. Exact canonical slug match
  if (trimmed in map) return trimmed;

  // 2. Known legacy alias match (preserves old slugify() links)
  const aliases = legacySubcategoryAliases[categorySlug];
  if (aliases && trimmed in aliases) return aliases[trimmed];

  // 3. Normalized token match against canonical slugs, aliases, and display labels
  const token = normalizeSlugToken(trimmed);
  if (token in map) return token;
  if (aliases && token in aliases) return aliases[token];

  const matchedEntry = Object.entries(map).find(([slug, label]) => {
    const labelClean = label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const labelWithAnd = normalizeSlugToken(label);
    return slug === token || labelClean === token || labelWithAnd === token || label.toLowerCase() === trimmed;
  });

  return matchedEntry?.[0];
}

export function getLegacySubcategoryRedirect(categorySlug: CollectionSlug, subcategorySlug: string): string | undefined {
  const aliases = legacySubcategoryAliases[categorySlug];
  if (!aliases) return undefined;
  const lowered = subcategorySlug.trim().toLowerCase();
  if (lowered in aliases) return aliases[lowered];
  return undefined;
}

export function getSubcategoryHref(categorySlug: CollectionSlug, subcategorySlug: string): string {
  return `/${categorySlug}/${subcategorySlug}`;
}

export function getCategoryOrSubcategoryHref(categorySlug: CollectionSlug, labelOrSlug?: string): string {
  if (!labelOrSlug || labelOrSlug.trim().toLowerCase() === "all") {
    return getCategoryHref(categorySlug);
  }
  const resolved = resolveSubcategorySlug(categorySlug, labelOrSlug);
  if (!resolved) {
    return getCategoryHref(categorySlug);
  }
  return getSubcategoryHref(categorySlug, resolved);
}

/**
 * Legacy product slug redirects map (old-slug -> canonical-slug).
 * Add entries here when a product slug is renamed to preserve old URLs with a 308 redirect.
 */
export const legacyProductSlugRedirects: Record<string, string> = {};

export function getProductHref(productSlug: string): string {
  return `/products/${productSlug}`;
}

export function getCanonicalUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized === "/" ? "" : normalized}`;
}

export function buildQueryString(
  params: Record<string, string | string[] | undefined>,
  excludeKeys: string[] = [],
): string {
  const excluded = new Set(excludeKeys);
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (excluded.has(key) || value === undefined) continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item !== undefined) query.append(key, item);
      }
    } else {
      query.set(key, value);
    }
  }
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

export function getAllCanonicalCategoryPaths(): Array<{
  category: CollectionSlug;
  subcategory?: string;
  path: string;
}> {
  const paths: Array<{ category: CollectionSlug; subcategory?: string; path: string }> = [];
  for (const category of COLLECTION_SLUGS) {
    paths.push({ category, path: getCategoryHref(category) });
    for (const subcategory of Object.keys(subcategoryCatalogCategories[category])) {
      paths.push({
        category,
        subcategory,
        path: getSubcategoryHref(category, subcategory),
      });
    }
  }
  return paths;
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: getCanonicalUrl(item.path),
    })),
  };
}
