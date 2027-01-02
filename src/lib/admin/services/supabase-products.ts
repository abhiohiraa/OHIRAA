import { createSupabaseServerClient } from "@/lib/supabase/server";
import { collectionLabels, type CollectionSlug } from "@/lib/collection-catalogs";
import { subcategoryCatalogCategories } from "@/lib/subcategory-routes";
import { combinationKey, moneyMinor } from "./product-variants";
import {
  localProducts,
  type AdminProduct,
  type ProductMedia,
  type ProductStatus,
  type ProductVariantDraft,
} from "./products";
import { sanitizeRichTextHtml } from "@/lib/sanitize-html";

export type AdminBackendStatus = {
  configured: boolean;
  schemaReady: boolean;
  authenticated: boolean;
  isAdmin: boolean;
  userEmail: string | null;
  message: string;
};

export type TaxonomySnapshot = {
  categories: { id: string; slug: string; name: string }[];
  subcategories: { id: string; categorySlug: string; slug: string; name: string }[];
  collections: { id: string; slug: string; title: string }[];
  tags: string[];
  source: "supabase" | "fallback";
};

function isMissingTableError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  return (
    error.code === "PGRST205" ||
    error.code === "42P01" ||
    Boolean(error.message && /Could not find the table|does not exist/i.test(error.message))
  );
}

function formatMinorOrEmpty(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "";
  const num = Number(value);
  if (!Number.isFinite(num)) return "";
  return (num / 100).toFixed(2);
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export async function getAdminBackendStatus(): Promise<AdminBackendStatus> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      configured: false,
      schemaReady: false,
      authenticated: false,
      isAdmin: false,
      userEmail: null,
      message: "Database connection is not configured for this environment.",
    };
  }

  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;

  const { error: probeError } = await supabase.from("products").select("id").limit(1);
  const schemaReady = !isMissingTableError(probeError);

  if (!schemaReady) {
    return {
      configured: true,
      schemaReady: false,
      authenticated: Boolean(user),
      isAdmin: false,
      userEmail: user?.email ?? null,
      message:
        "Supabase is connected, but the product management SQL migration has not been executed yet.",
    };
  }

  if (!user) {
    return {
      configured: true,
      schemaReady: true,
      authenticated: false,
      isAdmin: false,
      userEmail: null,
      message: "Sign in with an authorized staff account to create, edit, and publish products.",
    };
  }

  const { data: adminFlag, error: adminErr } = await supabase.rpc("is_admin");
  const isAdmin = !adminErr && Boolean(adminFlag);

  if (!isAdmin) {
    return {
      configured: true,
      schemaReady: true,
      authenticated: true,
      isAdmin: false,
      userEmail: user.email ?? null,
      message: "Your account is signed in, but does not have admin permissions.",
    };
  }

  return {
    configured: true,
    schemaReady: true,
    authenticated: true,
    isAdmin: true,
    userEmail: user.email ?? null,
    message: "Connected to Supabase.",
  };
}

export function fallbackTaxonomy(): TaxonomySnapshot {
  const categories = Object.entries(collectionLabels).map(([slug, name]) => ({
    id: slug,
    slug,
    name,
  }));
  const subcategories = (Object.entries(subcategoryCatalogCategories) as [CollectionSlug, Record<string, string>][]).flatMap(
    ([categorySlug, items]) =>
      Object.entries(items).map(([slug, name]) => ({
        id: `${categorySlug}:${slug}`,
        categorySlug,
        slug,
        name,
      })),
  );
  const collections = [
    { id: "best-sellers", slug: "best-sellers", title: "Best Sellers" },
    { id: "special-offers", slug: "special-offers", title: "Special Offers" },
    { id: "bloom", slug: "bloom", title: "BLOOM" },
    { id: "amore", slug: "amore", title: "AMORE" },
    { id: "grace", slug: "grace", title: "GRACE" },
    ...categories.map((c) => ({ id: c.slug, slug: c.slug, title: c.name })),
  ];
  return {
    categories,
    subcategories,
    collections,
    tags: ["Lab-Grown", "18K Gold", "Bridal", "Everyday", "Limited Edition", "Made to Order"],
    source: "fallback",
  };
}

export async function getTaxonomySnapshot(): Promise<TaxonomySnapshot> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return fallbackTaxonomy();

  const [catRes, subRes, colRes, tagRes] = await Promise.all([
    supabase.from("categories").select("id, slug, name").eq("is_active", true).order("display_order"),
    supabase.from("subcategories").select("id, category_id, slug, name").eq("is_active", true).order("display_order"),
    supabase.from("collections").select("id, slug, title").neq("status", "inactive").order("display_order"),
    supabase.from("products").select("tags").limit(200),
  ]);

  if (isMissingTableError(catRes.error) || !catRes.data?.length) {
    return fallbackTaxonomy();
  }

  const catSlugById = new Map(catRes.data.map((c) => [c.id, c.slug]));
  const tags = [
    ...new Set(
      (tagRes.data ?? []).flatMap((row) => (Array.isArray(row.tags) ? (row.tags as string[]) : [])),
    ),
  ].sort();

  return {
    categories: catRes.data,
    subcategories: (subRes.data ?? []).flatMap((s) => {
      const categorySlug = catSlugById.get(s.category_id);
      return categorySlug ? [{ id: s.id, categorySlug, slug: s.slug, name: s.name }] : [];
    }),
    collections: colRes.data ?? [],
    tags,
    source: "supabase",
  };
}

function mapRowToAdminProduct(row: any, catSlugById: Map<string, string>, subSlugById: Map<string, string>): AdminProduct {
  const media: ProductMedia[] = Array.isArray(row.product_media)
    ? [...row.product_media].sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0)).map((m: any) => ({
        id: m.id,
        path: m.public_url,
        storagePath: m.storage_path ?? undefined,
        alt: m.alt_text ?? "",
        kind: m.kind === "video" ? "video" : "image",
        mimeType: m.mime_type ?? undefined,
        byteSize: m.byte_size ?? undefined,
        isFeatured: Boolean(m.is_featured),
        variantOptionKey: m.variant_option_key ?? undefined,
        variantOptionValue: m.variant_option_value ?? undefined,
      }))
    : [];

  const variants: ProductVariantDraft[] = Array.isArray(row.product_variants)
    ? [...row.product_variants].sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0)).map((v: any) => ({
        id: v.id,
        options: (v.options ?? {}) as Record<string, string>,
        sku: v.sku ?? "",
        price: formatMinorOrEmpty(v.price_minor),
        compareAtPrice: formatMinorOrEmpty(v.compare_at_price_minor),
        costPerItem: formatMinorOrEmpty(v.cost_minor),
        barcode: v.barcode ?? "",
        trackInventory: Boolean(v.track_inventory),
        inventoryQuantity: String(v.inventory_quantity ?? 0),
        continueSelling: Boolean(v.continue_selling),
        lowStockThreshold: String(v.low_stock_threshold ?? 5),
        grossWeight: v.gross_weight !== null && v.gross_weight !== undefined ? String(v.gross_weight) : "",
        netGoldWeight: v.net_metal_weight !== null && v.net_metal_weight !== undefined ? String(v.net_metal_weight) : "",
        diamondWeight: v.diamond_weight !== null && v.diamond_weight !== undefined ? String(v.diamond_weight) : "",
        diamondCount: v.diamond_count !== null && v.diamond_count !== undefined ? String(v.diamond_count) : "",
        makingCharges: formatMinorOrEmpty(v.making_charges_minor),
        otherCharges: formatMinorOrEmpty(v.other_charges_minor),
        imagePaths: v.image_url ? [v.image_url] : [],
        enabled: v.enabled !== false,
        orderReferences: v.order_references ?? 0,
      }))
    : [];

  const categorySlug = (row.primary_category_id ? catSlugById.get(row.primary_category_id) : "") as CollectionSlug | "";
  const subcategorySlug = row.primary_subcategory_id ? (subSlugById.get(row.primary_subcategory_id) ?? "") : "";
  const additionalCategories = Array.isArray(row.product_categories)
    ? row.product_categories.map((pc: any) => catSlugById.get(pc.category_id)).filter(Boolean) as CollectionSlug[]
    : [];
  const collectionSlugs = Array.isArray(row.product_collections)
    ? row.product_collections.map((pc: any) => pc.collections?.slug).filter(Boolean) as string[]
    : [];

  const variantInventoryTotal = variants.length
    ? variants.filter((v) => v.enabled !== false).reduce((sum, v) => sum + Number(v.inventoryQuantity || 0), 0)
    : Number(row.inventory_quantity ?? 0);

  const rawSpecs = (row.specifications ?? {}) as Record<string, unknown>;
  const savedShipping = (rawSpecs._shipping ?? row.shipping_dimensions ?? {}) as {
    requiresShipping?: boolean;
    weight?: string;
    weightUnit?: "g" | "kg" | "oz" | "lb";
    length?: string;
    width?: string;
    height?: string;
  };
  const cleanSpecs = { ...rawSpecs };
  delete cleanSpecs._shipping;

  const weightUnitRaw = row.weight_unit ?? savedShipping.weightUnit ?? "g";
  const shippingWeightUnit: "g" | "kg" | "oz" | "lb" =
    weightUnitRaw === "kg" || weightUnitRaw === "oz" || weightUnitRaw === "lb" ? weightUnitRaw : "g";

  return {
    id: row.id,
    slug: row.slug,
    title: row.title ?? "",
    shortDescription: row.short_description ?? "",
    description: row.description_html ?? "",
    productType: row.product_type ?? "",
    vendor: row.vendor ?? "OHIRAA",
    category: categorySlug,
    subcategory: subcategorySlug,
    additionalCategories,
    collections: collectionSlugs.join(", "),
    collectionSlugs,
    tags: Array.isArray(row.tags) ? row.tags : [],
    jewelleryType: (row.jewellery_type ?? "") as AdminProduct["jewelleryType"],
    price: formatMinorOrEmpty(row.price_minor),
    compareAtPrice: formatMinorOrEmpty(row.compare_at_price_minor),
    costPerItem: formatMinorOrEmpty(row.cost_minor),
    taxable: row.taxable !== false,
    currency: "USD",
    sku: row.base_sku ?? "",
    barcode: row.barcode ?? "",
    status: (row.status ?? "draft") as ProductStatus,
    onlineStorePublished: Boolean(row.online_store_published),
    trackInventory: Boolean(row.track_inventory),
    inventory: variantInventoryTotal,
    inventoryQuantity: String(row.inventory_quantity ?? 0),
    continueSelling: Boolean(row.continue_selling),
    lowStockThreshold: String(row.low_stock_threshold ?? 5),
    inventoryLocation: row.inventory_location ?? "Primary Studio",
    requiresShipping:
      typeof row.requires_shipping === "boolean"
        ? row.requires_shipping
        : typeof savedShipping.requiresShipping === "boolean"
          ? savedShipping.requiresShipping
          : true,
    shippingWeight:
      row.shipping_weight !== null && row.shipping_weight !== undefined
        ? String(row.shipping_weight)
        : (savedShipping.weight ?? ""),
    shippingWeightUnit,
    shippingDimensions: {
      length: row.shipping_dimensions?.length ?? savedShipping.length ?? "",
      width: row.shipping_dimensions?.width ?? savedShipping.width ?? "",
      height: row.shipping_dimensions?.height ?? savedShipping.height ?? "",
    },
    media,
    specifications: cleanSpecs as AdminProduct["specifications"],
    variantOptions: (row.variant_options ?? {}) as AdminProduct["variantOptions"],
    variants,
    seoTitle: row.seo_title ?? "",
    metaDescription: row.meta_description ?? "",
    hasDiamonds: Boolean(row.has_diamonds),
    publishedAt: row.published_at ?? null,
    updatedAt: row.updated_at ?? null,
    source: "supabase",
  };
}

export async function listAdminProducts(): Promise<{
  products: AdminProduct[];
  status: AdminBackendStatus;
}> {
  const status = await getAdminBackendStatus();
  const fallback = localProducts();

  if (!status.configured || !status.schemaReady || !status.isAdmin) {
    return { products: fallback, status };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { products: fallback, status };

  const [catRes, subRes, prodRes] = await Promise.all([
    supabase.from("categories").select("id, slug"),
    supabase.from("subcategories").select("id, slug"),
    supabase
      .from("products")
      .select(
        "*, product_media(*), product_variants(*), product_categories(category_id), product_collections(collection_id, collections(slug))",
      )
      .order("updated_at", { ascending: false }),
  ]);

  if (prodRes.error) {
    return { products: fallback, status };
  }

  const catSlugById = new Map((catRes.data ?? []).map((c) => [c.id, c.slug]));
  const subSlugById = new Map((subRes.data ?? []).map((s) => [s.id, s.slug]));
  const dbProducts = (prodRes.data ?? []).map((row) => mapRowToAdminProduct(row, catSlugById, subSlugById));

  // Show live Supabase products first, followed by local catalog items not yet imported
  const dbSlugs = new Set(dbProducts.map((p) => p.slug));
  return {
    products: [...dbProducts, ...fallback.filter((p) => !dbSlugs.has(p.slug))],
    status,
  };
}

export async function getAdminProduct(idOrSlug: string): Promise<{
  product: AdminProduct | undefined;
  status: AdminBackendStatus;
}> {
  const status = await getAdminBackendStatus();
  const supabase = await createSupabaseServerClient();

  if (supabase && status.schemaReady && status.isAdmin) {
    const query = supabase
      .from("products")
      .select(
        "*, product_media(*), product_variants(*), product_categories(category_id), product_collections(collection_id, collections(slug))",
      );
    const { data, error } = isUuid(idOrSlug)
      ? await query.eq("id", idOrSlug).maybeSingle()
      : await query.eq("slug", idOrSlug).maybeSingle();

    if (!error && data) {
      const [catRes, subRes] = await Promise.all([
        supabase.from("categories").select("id, slug"),
        supabase.from("subcategories").select("id, slug"),
      ]);
      const catSlugById = new Map((catRes.data ?? []).map((c) => [c.id, c.slug]));
      const subSlugById = new Map((subRes.data ?? []).map((s) => [s.id, s.slug]));
      return { product: mapRowToAdminProduct(data, catSlugById, subSlugById), status };
    }
  }

  const local = localProducts().find((p) => p.id === idOrSlug || p.slug === idOrSlug);
  return { product: local, status };
}

export function serializeProductPayload(product: AdminProduct) {
  const rawPriceMinor = product.price.trim() ? Number(moneyMinor(product.price) ?? 0) : 0;
  const rawCompareMinor = product.compareAtPrice.trim() ? Number(moneyMinor(product.compareAtPrice) ?? 0) || null : null;

  const pricedVariants = product.variants
    .filter((v) => v.enabled !== false && v.price.trim())
    .map((v) => ({
      price: Number(moneyMinor(v.price) ?? 0),
      compare: v.compareAtPrice?.trim() ? Number(moneyMinor(v.compareAtPrice) ?? 0) || null : null,
    }))
    .filter((v) => v.price > 0)
    .sort((a, b) => a.price - b.price);
  const lowestVariant = pricedVariants[0];

  const effectivePriceMinor = rawPriceMinor > 0 ? rawPriceMinor : lowestVariant?.price ?? 0;
  const priceMinor = String(effectivePriceMinor);
  const compareMinor =
    rawCompareMinor !== null
      ? String(rawCompareMinor)
      : lowestVariant?.compare !== null && lowestVariant?.compare !== undefined && lowestVariant.compare > effectivePriceMinor
        ? String(lowestVariant.compare)
        : null;
  const costMinor = product.costPerItem.trim() ? moneyMinor(product.costPerItem)?.toString() ?? null : null;

  // Build storefront-compatible variantOptions from active variant axes
  const colorSet = new Set<string>();
  const puritySet = new Set<string>();
  const claritySet = new Set<string>();
  const ringSizes = new Set<string>();
  const neckLengths = new Set<string>();
  const braceLengths = new Set<string>();

  for (const v of product.variants) {
    if (v.enabled === false) continue;
    for (const [k, rawVal] of Object.entries(v.options)) {
      const val = rawVal.trim();
      if (!val) continue;
      const lk = k.toLowerCase();
      if (lk.includes("color")) colorSet.add(val);
      else if (lk.includes("purity") || lk.includes("karat")) puritySet.add(val);
      else if (lk.includes("clarity")) claritySet.add(val);
      else if (lk === "ring_size" || lk === "size") ringSizes.add(val);
      else if (lk === "necklace_length") neckLengths.add(val);
      else if (lk === "bracelet_length") braceLengths.add(val);
    }
  }

  const mergedVariantOptions = {
    ...product.variantOptions,
    ...(product.variantOptions.axes?.length ? { axes: product.variantOptions.axes } : {}),
    ...(colorSet.size ? { metalColors: [...colorSet] } : {}),
    ...(puritySet.size ? { metalPurities: [...puritySet] } : {}),
    ...(claritySet.size ? { diamondClarities: [...claritySet] } : {}),
    ...(ringSizes.size ? { ringSize: [...ringSizes] } : {}),
    ...(neckLengths.size ? { necklaceLength: [...neckLengths] } : {}),
    ...(braceLengths.size ? { braceletLength: [...braceLengths] } : {}),
  };

  return {
    id: isUuid(product.id) ? product.id : null,
    slug: product.slug.trim().toLowerCase(),
    title: product.title.trim(),
    short_description: product.shortDescription.trim(),
    description_html: sanitizeRichTextHtml(product.description),
    product_type: product.productType.trim(),
    vendor: product.vendor.trim() || "OHIRAA",
    jewellery_type: product.jewelleryType || null,
    category_slug: product.category || null,
    subcategory_slug: product.subcategory || null,
    additional_category_slugs: product.additionalCategories,
    collection_slugs: product.collectionSlugs,
    tags: product.tags.map((t) => t.trim()).filter(Boolean),
    base_sku: product.sku.trim(),
    barcode: product.barcode.trim(),
    price_minor: priceMinor,
    compare_at_price_minor: compareMinor,
    cost_minor: costMinor,
    currency: product.currency || "USD",
    taxable: product.taxable,
    track_inventory: product.trackInventory,
    inventory_quantity: Number.parseInt(product.inventoryQuantity || "0", 10) || 0,
    continue_selling: product.continueSelling,
    low_stock_threshold: Number.parseInt(product.lowStockThreshold || "5", 10) || 5,
    inventory_location: product.inventoryLocation.trim() || "Primary Studio",
    has_diamonds: product.hasDiamonds,
    specifications: {
      ...product.specifications,
      _shipping: {
        requiresShipping: product.requiresShipping,
        weight: product.shippingWeight.trim(),
        weightUnit: product.shippingWeightUnit || "g",
        length: product.shippingDimensions?.length?.trim() || "",
        width: product.shippingDimensions?.width?.trim() || "",
        height: product.shippingDimensions?.height?.trim() || "",
      },
    },
    variant_options: mergedVariantOptions,
    requires_shipping: product.requiresShipping,
    shipping_weight: product.shippingWeight.trim() || null,
    weight_unit: product.shippingWeightUnit || "g",
    shipping_dimensions: product.shippingDimensions ?? {},
    status: product.status ?? "draft",
    online_store_published: product.onlineStorePublished,
    seo_title: product.seoTitle.trim(),
    meta_description: product.metaDescription.trim(),
    media: product.media
      .filter((m) => m.path.trim())
      .map((m, idx) => ({
        storage_path: m.storagePath ?? null,
        public_url: m.path.trim(),
        alt_text: m.alt.trim(),
        kind: m.kind,
        mime_type: m.mimeType ?? null,
        byte_size: m.byteSize ?? null,
        is_featured: Boolean(m.isFeatured || idx === 0),
        variant_option_key: m.variantOptionKey ?? null,
        variant_option_value: m.variantOptionValue ?? null,
      })),
    variants: product.variants.map((v) => ({
      combination_key: combinationKey(v.options),
      options: v.options,
      sku: v.sku.trim(),
      barcode: (v.barcode ?? "").trim(),
      price_minor: (v.price.trim() ? moneyMinor(v.price) : moneyMinor(product.price))?.toString() ?? "0",
      compare_at_price_minor: v.compareAtPrice?.trim() ? moneyMinor(v.compareAtPrice)?.toString() ?? null : null,
      cost_minor: v.costPerItem?.trim() ? moneyMinor(v.costPerItem)?.toString() ?? null : null,
      track_inventory: Boolean(v.trackInventory),
      inventory_quantity: Number.parseInt(v.inventoryQuantity || "0", 10) || 0,
      continue_selling: Boolean(v.continueSelling),
      low_stock_threshold: Number.parseInt(v.lowStockThreshold || "5", 10) || 5,
      gross_weight: v.grossWeight?.trim() || null,
      net_metal_weight: v.netGoldWeight?.trim() || null,
      diamond_weight: v.diamondWeight?.trim() || null,
      diamond_count: v.diamondCount?.trim() || null,
      making_charges_minor: v.makingCharges?.trim() ? moneyMinor(v.makingCharges)?.toString() ?? null : null,
      other_charges_minor: v.otherCharges?.trim() ? moneyMinor(v.otherCharges)?.toString() ?? null : null,
      image_url: v.imagePaths?.[0]?.trim() || null,
      requires_shipping: v.requiresShipping ?? product.requiresShipping,
      weight_unit: product.shippingWeightUnit || "g",
      enabled: v.enabled !== false,
    })),
  };
}
