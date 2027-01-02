import {
  allCollectionProducts,
  getProductPrimaryHierarchy,
  resolveProductJewelleryType,
  type CollectionSlug,
} from "@/lib/collection-catalogs";
import type {
  JewelleryType,
  ProductSpecifications,
  ProductVariantOptions,
} from "@/lib/product-attributes";
import {
  getProductAttributeDefinition,
  resolveJewelleryTypeFromHierarchy,
} from "@/lib/product-attributes";
import { combinationKey, moneyMinor, validateVariant } from "./product-variants";

export type ProductStatus = "draft" | "active" | "archived";

export type ProductMedia = {
  id?: string;
  path: string;
  storagePath?: string;
  alt: string;
  kind: "image" | "video";
  mimeType?: string;
  byteSize?: number;
  isFeatured?: boolean;
  variantOptionKey?: string;
  variantOptionValue?: string;
};

export type ProductVariantDraft = {
  id?: string;
  options: Record<string, string>;
  sku: string;
  price: string;
  compareAtPrice?: string;
  costPerItem?: string;
  barcode?: string;
  inventoryQuantity?: string;
  trackInventory?: boolean;
  continueSelling?: boolean;
  lowStockThreshold?: string;
  enabled?: boolean;
  requiresShipping?: boolean;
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
  productType: string;
  vendor: string;
  category: CollectionSlug | "";
  subcategory: string;
  additionalCategories: CollectionSlug[];
  collections: string;
  collectionSlugs: string[];
  tags: string[];
  jewelleryType: JewelleryType | "";
  price: string;
  compareAtPrice: string;
  costPerItem: string;
  taxable: boolean;
  currency: "USD";
  sku: string;
  barcode: string;
  status: ProductStatus | null;
  onlineStorePublished: boolean;
  trackInventory: boolean;
  inventory: number | null;
  inventoryQuantity: string;
  continueSelling: boolean;
  lowStockThreshold: string;
  inventoryLocation: string;
  requiresShipping: boolean;
  shippingWeight: string;
  shippingWeightUnit: "g" | "kg" | "oz" | "lb";
  shippingDimensions: { length?: string; width?: string; height?: string };
  media: ProductMedia[];
  specifications: ProductSpecifications;
  variantOptions: ProductVariantOptions;
  variants: ProductVariantDraft[];
  seoTitle: string;
  metaDescription: string;
  hasDiamonds: boolean;
  publishedAt?: string | null;
  updatedAt?: string | null;
  source: "supabase" | "local-catalog";
};

export interface AdminProductReader {
  list(): Promise<AdminProduct[]>;
  get(id: string): Promise<AdminProduct | undefined>;
}

/** Read-only fallback from storefront static catalog. */
export function localProducts(): AdminProduct[] {
  const seen = new Set<string>();
  return allCollectionProducts.flatMap((product) => {
    if (seen.has(product.slug)) return [];
    seen.add(product.slug);
    const hierarchy = getProductPrimaryHierarchy(product);
    const specs = product.specifications ?? {};
    return [
      {
        id: product.slug,
        slug: product.slug,
        title: product.name,
        shortDescription: "",
        description: "",
        productType: resolveProductJewelleryType(product) ?? "",
        vendor: "OHIRAA",
        category: hierarchy.categorySlug ?? "",
        subcategory: hierarchy.subcategorySlug ?? "",
        additionalCategories: product.additionalCategories?.map((item) => item.category) ?? [],
        collections: "",
        collectionSlugs: hierarchy.categorySlug ? [hierarchy.categorySlug] : [],
        tags: [],
        jewelleryType: resolveProductJewelleryType(product) ?? "",
        price: String(product.price),
        compareAtPrice: product.compareAtPrice === undefined ? "" : String(product.compareAtPrice),
        costPerItem: "",
        taxable: true,
        currency: "USD" as const,
        sku: "",
        barcode: "",
        status: null,
        onlineStorePublished: false,
        trackInventory: false,
        inventory: null,
        inventoryQuantity: "",
        continueSelling: false,
        lowStockThreshold: "5",
        inventoryLocation: "Primary Studio",
        requiresShipping: true,
        shippingWeight: "",
        shippingWeightUnit: "g",
        shippingDimensions: {},
        media: [{ path: `/assets/${product.image}`, alt: product.name, kind: "image" as const, isFeatured: true }],
        specifications: specs,
        variantOptions: product.variantOptions ?? {},
        variants: [],
        seoTitle: "",
        metaDescription: "",
        hasDiamonds: Object.keys(specs).some((key) => key.includes("diamond")),
        publishedAt: null,
        updatedAt: null,
        source: "local-catalog" as const,
      },
    ];
  });
}

export const productReader: AdminProductReader = {
  async list() {
    return localProducts();
  },
  async get(id) {
    return localProducts().find((product) => product.id === id);
  },
};

export function emptyProduct(): AdminProduct {
  return {
    id: "",
    slug: "",
    title: "",
    shortDescription: "",
    description: "",
    productType: "",
    vendor: "OHIRAA",
    category: "",
    subcategory: "",
    additionalCategories: [],
    collections: "",
    collectionSlugs: [],
    tags: [],
    jewelleryType: "",
    price: "",
    compareAtPrice: "",
    costPerItem: "",
    taxable: true,
    currency: "USD",
    sku: "",
    barcode: "",
    status: "draft",
    onlineStorePublished: false,
    trackInventory: true,
    inventory: 0,
    inventoryQuantity: "0",
    continueSelling: false,
    lowStockThreshold: "5",
    inventoryLocation: "Primary Studio",
    requiresShipping: true,
    shippingWeight: "",
    shippingWeightUnit: "g",
    shippingDimensions: {},
    media: [],
    specifications: {},
    variantOptions: {},
    variants: [],
    seoTitle: "",
    metaDescription: "",
    hasDiamonds: false,
    publishedAt: null,
    updatedAt: null,
    source: "supabase",
  };
}

export function validateProductForDraft(product: AdminProduct): string[] {
  const errors: string[] = [];
  if (!product.title.trim()) errors.push("Product title is required.");
  if (product.shortDescription.length > 250) errors.push("Short description must be 250 characters or fewer.");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.slug)) {
    errors.push("Use a URL slug with lowercase letters, numbers and hyphens.");
  }
  const jewelleryType =
    product.jewelleryType || resolveJewelleryTypeFromHierarchy(product.category || undefined, product.subcategory || undefined);
  const variantOptionKeys = new Set([
    ...(product.variantOptions.axes ?? []).map((axis) => axis.key),
    ...product.variants.flatMap((variant) => Object.keys(variant.options)),
  ]);
  for (const key of variantOptionKeys) {
    const definition = getProductAttributeDefinition(key);
    if (definition?.scope === "category" && (!jewelleryType || !definition.applicableTypes.includes(jewelleryType))) {
      errors.push(`${definition.label} is not available for this product category. Remove or replace that variant option.`);
    }
  }
  if (product.price.trim()) {
    const price = moneyMinor(product.price);
    if (price === null) errors.push("Enter a valid selling price with at most two decimal places.");
    if (product.compareAtPrice.trim()) {
      const compare = moneyMinor(product.compareAtPrice);
      if (compare === null || price === null || compare < price) {
        errors.push("Compare-at price must be at least the selling price.");
      }
    }
  }
  if (product.costPerItem.trim() && moneyMinor(product.costPerItem) === null) {
    errors.push("Cost per item must be a valid monetary amount.");
  }
  if (product.trackInventory && product.inventoryQuantity.trim() && !/^\d+$/.test(product.inventoryQuantity.trim())) {
    errors.push("Inventory quantity must be a nonnegative whole number.");
  }
  product.variants.forEach((row, index) =>
    validateVariant(row).forEach((error) => errors.push(`Variant ${index + 1}: ${error}`)),
  );
  const combinations = product.variants.map((row) => combinationKey(row.options));
  if (new Set(combinations).size !== combinations.length) {
    errors.push("Variant combinations must be unique.");
  }
  const skus = product.variants.map((row) => row.sku.trim().toLowerCase()).filter(Boolean);
  if (new Set(skus).size !== skus.length) {
    errors.push("Variant SKUs must be unique.");
  }
  return errors;
}

export function validateProductDraft(product: AdminProduct): string[] {
  const errors = validateProductForDraft(product);
  if (!product.category) errors.push("Select a main category.");
  if (!product.jewelleryType) errors.push("Select a jewellery type.");
  const price = moneyMinor(product.price);
  if (price === null) errors.push("Enter a valid selling price with at most two decimal places.");
  if (product.compareAtPrice.trim()) {
    const compare = moneyMinor(product.compareAtPrice);
    if (compare === null || price === null || compare < price) {
      errors.push("Compare-at price must be at least the selling price.");
    }
  }
  if (product.media.some((item) => !item.path.trim())) {
    errors.push("Each media item needs a valid image or video path.");
  }
  return errors;
}

export function validateProductForPublish(product: AdminProduct): string[] {
  const errors = validateProductDraft(product);
  if (!product.media.some((item) => item.kind === "image" && item.path.trim())) {
    errors.push("Upload or select at least one featured image before publishing.");
  }
  if (product.media.some((item) => item.path.trim() && !item.alt.trim())) {
    errors.push("Add alt text to each media item before publishing.");
  }
  if (!product.shortDescription.trim() && !product.description.trim()) {
    errors.push("Add a short or full description before publishing.");
  }
  const activeVariants = product.variants.filter((v) => v.enabled !== false);
  if (activeVariants.some((v) => v.trackInventory && !/^\d+$/.test((v.inventoryQuantity ?? "").trim()))) {
    errors.push("Each tracked active variant needs a nonnegative whole inventory quantity.");
  }
  if (product.requiresShipping && product.shippingWeight.trim() && !/^\d+(?:\.\d{1,4})?$/.test(product.shippingWeight.trim())) {
    errors.push("Shipping weight must be a nonnegative number.");
  }
  return [...new Set(errors)];
}

export function duplicateProductDraft(product: AdminProduct): AdminProduct {
  const copy = structuredClone(product);
  return {
    ...copy,
    id: "",
    title: copy.title + " copy",
    slug: copy.slug + "-copy",
    sku: "",
    status: "draft",
    onlineStorePublished: false,
    publishedAt: null,
    variants: copy.variants.map((row) => {
      const variant = { ...row, sku: "" };
      delete variant.id;
      delete variant.orderReferences;
      return variant;
    }),
  };
}
