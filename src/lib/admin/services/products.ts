import {
  allCollectionProducts, getProductPrimaryHierarchy, resolveProductJewelleryType,
  type CollectionSlug,
} from "@/lib/collection-catalogs";
import type { JewelleryType, ProductSpecifications, ProductVariantOptions } from "@/lib/product-attributes";
import { combinationKey, moneyMinor, validateVariant } from "./product-variants";

export type ProductStatus = "draft" | "published" | "archived";
export type ProductMedia = { path: string; alt: string; kind: "image" | "video" };
export type ProductVariantDraft = {
  id?: string;
  options: Record<string, string>;
  sku: string;
  price: string;
  compareAtPrice?: string;
  barcode?: string;
  inventoryQuantity?: string;
  trackInventory?: boolean;
  enabled?: boolean;
  grossWeight?: string;
  netGoldWeight?: string;
  diamondWeight?: string;
  diamondCount?: string;
  makingCharges?: string;
  otherCharges?: string;
  imagePaths?: string[];
  orderReferences?: number;
};
export type AdminProduct = {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  category: CollectionSlug | "";
  subcategory: string;
  additionalCategories: CollectionSlug[];
  collections: string;
  jewelleryType: JewelleryType | "";
  price: string;
  compareAtPrice: string;
  currency: "USD";
  sku: string;
  status: ProductStatus | null;
  inventory: null;
  media: ProductMedia[];
  specifications: ProductSpecifications;
  variantOptions: ProductVariantOptions;
  variants: ProductVariantDraft[];
  seoTitle: string;
  metaDescription: string;
  hasDiamonds: boolean;
  source: "local-catalog";
};
export interface AdminProductReader {
  list(): Promise<AdminProduct[]>;
  get(id: string): Promise<AdminProduct | undefined>;
}

/** Read-only storefront preview. Missing fields are intentionally left unknown. */
function localProducts(): AdminProduct[] {
  const seen = new Set<string>();
  return allCollectionProducts.flatMap(product => {
    if (seen.has(product.slug)) return [];
    seen.add(product.slug);
    const hierarchy = getProductPrimaryHierarchy(product);
    const specs = product.specifications ?? {};
    return [{
      id: product.slug, slug: product.slug, title: product.name,
      shortDescription: "", description: "",
      category: hierarchy.categorySlug ?? "", subcategory: hierarchy.subcategorySlug ?? "",
      additionalCategories: product.additionalCategories?.map(item => item.category) ?? [],
      collections: "", jewelleryType: resolveProductJewelleryType(product) ?? "",
      price: String(product.price), compareAtPrice: product.compareAtPrice === undefined ? "" : String(product.compareAtPrice),
      currency: "USD" as const, sku: "", status: null, inventory: null,
      media: [{ path: `/assets/${product.image}`, alt: product.name, kind: "image" as const }],
      specifications: specs, variantOptions: product.variantOptions ?? {}, variants: [],
      seoTitle: "", metaDescription: "", hasDiamonds: Object.keys(specs).some(key => key.includes("diamond")),
      source: "local-catalog" as const,
    }];
  });
}
export const productReader: AdminProductReader = {
  async list() { return localProducts(); },
  async get(id) { return localProducts().find(product => product.id === id); },
};
export function emptyProduct(): AdminProduct {
  return {
    id: "", slug: "", title: "", shortDescription: "", description: "", category: "", subcategory: "",
    additionalCategories: [], collections: "", jewelleryType: "", price: "", compareAtPrice: "", currency: "USD",
    sku: "", status: "draft", inventory: null, media: [], specifications: {}, variantOptions: {},
    variants: [], seoTitle: "", metaDescription: "", hasDiamonds: false, source: "local-catalog",
  };
}
export function validateProductDraft(product: AdminProduct): string[] {
  const errors: string[] = [];
  if (!product.title.trim()) errors.push("Product title is required.");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.slug)) errors.push("Use a URL slug with lowercase letters, numbers and hyphens.");
  if (!product.category) errors.push("Select a main category.");
  if (!product.jewelleryType) errors.push("Select a jewellery type.");
  const price = moneyMinor(product.price);
  if (price === null) errors.push("Enter a valid selling price with at most two decimal places.");
  const compare = moneyMinor(product.compareAtPrice);
  if (product.compareAtPrice && (compare === null || price === null || compare < price)) errors.push("Compare-at price must be at least the selling price.");
  product.variants.forEach((row, index) => validateVariant(row).forEach(error => errors.push("Variant " + (index + 1) + ": " + error)));
  const combinations = product.variants.map(row => combinationKey(row.options));
  if (new Set(combinations).size !== combinations.length) errors.push("Variant combinations must be unique.");
  if (product.media.some(item => !item.path.trim() || !item.alt.trim())) errors.push("Each media reference needs a path and alt text.");
  const skus = product.variants.map(row => row.sku.trim().toLowerCase()).filter(Boolean);
  if (new Set(skus).size !== skus.length) errors.push("Variant SKUs must be unique.");
  return errors;
}

export function duplicateProductDraft(product: AdminProduct): AdminProduct {
  const copy = structuredClone(product);
  return { ...copy, id: "", title: copy.title + " copy", slug: copy.slug + "-copy",
    sku: "", status: "draft", variants: copy.variants.map(row => {
      const variant = { ...row, sku: "" };
      delete variant.id;
      delete variant.orderReferences;
      return variant;
    }) };
}

