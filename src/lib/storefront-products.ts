import { unstable_cache } from "next/cache";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import { sanitizeRichTextHtml } from "@/lib/sanitize-html";
import type { CollectionProduct, CollectionSlug } from "@/lib/collection-catalogs";
import {
  resolveJewelleryTypeFromHierarchy,
  type JewelleryType,
  type ProductSpecifications,
  type ProductVariantOptions,
} from "@/lib/product-attributes";
import { getSubcategoryLabel } from "@/lib/subcategory-routes";

export type LiveStorefrontVariant = {
  id: string;
  combinationKey: string;
  options: Record<string, string>;
  sku: string;
  price: number;
  compareAtPrice?: number;
  trackInventory: boolean;
  inventoryQuantity: number;
  continueSelling: boolean;
  grossWeight?: number;
  netMetalWeight?: number;
  diamondWeight?: number;
  diamondCount?: number;
  imageUrl?: string;
  enabled: boolean;
};

export type LiveStorefrontMedia = {
  url: string;
  alt: string;
  kind: "image" | "video";
  isFeatured: boolean;
  variantOptionKey?: string;
  variantOptionValue?: string;
};

export type LiveStorefrontProduct = {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  descriptionHtml: string;
  categorySlug: CollectionSlug;
  subcategorySlug?: string;
  subcategoryLabel?: string;
  jewelleryType?: JewelleryType;
  price: number;
  compareAtPrice?: number;
  currency: string;
  trackInventory: boolean;
  inventoryQuantity: number;
  continueSelling: boolean;
  baseSku: string;
  specifications: ProductSpecifications;
  variantOptions: ProductVariantOptions;
  media: LiveStorefrontMedia[];
  variants: LiveStorefrontVariant[];
  seoTitle?: string;
  metaDescription?: string;
};

function isMissingTable(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  return (
    error.code === "PGRST205" ||
    error.code === "42P01" ||
    Boolean(error.message && /Could not find the table|does not exist/i.test(error.message))
  );
}

export async function resolveProductSlugRedirect(oldSlug: string): Promise<string | null> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("product_slug_redirects")
    .select("new_slug")
    .eq("old_slug", oldSlug)
    .maybeSingle();
  if (error || !data?.new_slug || data.new_slug === oldSlug) return null;
  return data.new_slug;
}

export async function getPublishedProductBySlug(
  slug: string,
): Promise<LiveStorefrontProduct | null> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("products")
    .select(
      "*, product_media(*), product_variants(*)",
    )
    .eq("slug", slug)
    .eq("status", "active")
    .eq("online_store_published", true)
    .maybeSingle();

  if (error || !data) {
    if (error && !isMissingTable(error)) return null;
    return null;
  }

  let categorySlug: CollectionSlug = "rings";
  let subcategorySlug: string | undefined;
  let subcategoryLabel: string | undefined;

  if (data.primary_category_id) {
    const { data: cat } = await supabase
      .from("categories")
      .select("slug")
      .eq("id", data.primary_category_id)
      .maybeSingle();
    if (cat?.slug) categorySlug = cat.slug as CollectionSlug;
  }

  if (data.primary_subcategory_id) {
    const { data: sub } = await supabase
      .from("subcategories")
      .select("slug, name")
      .eq("id", data.primary_subcategory_id)
      .maybeSingle();
    if (sub) {
      subcategorySlug = sub.slug;
      subcategoryLabel = sub.name;
    }
  }

  const media: LiveStorefrontMedia[] = Array.isArray(data.product_media)
    ? [...data.product_media]
        .sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
        .map((m: any) => ({
          url: m.public_url,
          alt: m.alt_text || data.title,
          kind: m.kind === "video" ? "video" : "image",
          isFeatured: Boolean(m.is_featured),
          variantOptionKey: m.variant_option_key ?? undefined,
          variantOptionValue: m.variant_option_value ?? undefined,
        }))
    : [];

  const variants: LiveStorefrontVariant[] = Array.isArray(data.product_variants)
    ? [...data.product_variants]
        .filter((v: any) => v.enabled !== false)
        .sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
        .map((v: any) => ({
          id: v.id,
          combinationKey: v.combination_key ?? "",
          options: (v.options ?? {}) as Record<string, string>,
          sku: v.sku ?? "",
          price: Number(v.price_minor ?? 0) / 100,
          compareAtPrice:
            v.compare_at_price_minor !== null && v.compare_at_price_minor !== undefined
              ? Number(v.compare_at_price_minor) / 100
              : undefined,
          trackInventory: Boolean(v.track_inventory),
          inventoryQuantity: Number(v.inventory_quantity ?? 0),
          continueSelling: Boolean(v.continue_selling),
          grossWeight:
            v.gross_weight !== null && v.gross_weight !== undefined ? Number(v.gross_weight) : undefined,
          netMetalWeight:
            v.net_metal_weight !== null && v.net_metal_weight !== undefined ? Number(v.net_metal_weight) : undefined,
          diamondWeight:
            v.diamond_weight !== null && v.diamond_weight !== undefined ? Number(v.diamond_weight) : undefined,
          diamondCount:
            v.diamond_count !== null && v.diamond_count !== undefined ? Number(v.diamond_count) : undefined,
          imageUrl: v.image_url ?? undefined,
          enabled: v.enabled !== false,
        }))
    : [];

  const rawSpecs = { ...((data.specifications ?? {}) as Record<string, unknown>) };
  delete rawSpecs._shipping;

  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    shortDescription: data.short_description ?? "",
    descriptionHtml: sanitizeRichTextHtml(data.description_html ?? ""),
    categorySlug,
    subcategorySlug,
    subcategoryLabel,
    jewelleryType:
      resolveJewelleryTypeFromHierarchy(categorySlug, subcategorySlug) ??
      ((data.jewellery_type ?? undefined) as JewelleryType | undefined),
    price: Number(data.price_minor ?? 0) / 100,
    compareAtPrice:
      data.compare_at_price_minor !== null && data.compare_at_price_minor !== undefined
        ? Number(data.compare_at_price_minor) / 100
        : undefined,
    currency: data.currency ?? "USD",
    trackInventory: Boolean(data.track_inventory),
    inventoryQuantity: Number(data.inventory_quantity ?? 0),
    continueSelling: Boolean(data.continue_selling),
    baseSku: data.base_sku ?? "",
    specifications: rawSpecs as ProductSpecifications,
    variantOptions: (data.variant_options ?? {}) as ProductVariantOptions,
    media,
    variants,
    seoTitle: data.seo_title || undefined,
    metaDescription: data.meta_description || undefined,
  };
}

const fetchPublishedProductsCached = unstable_cache(
  async (): Promise<CollectionProduct[]> => {
    const supabase = createSupabasePublicClient();
    if (!supabase) return [];

    const [prodRes, catRes, subRes] = await Promise.all([
      supabase
        .from("products")
        .select(
          "id, slug, title, price_minor, compare_at_price_minor, primary_category_id, primary_subcategory_id, jewellery_type, specifications, variant_options, status, online_store_published, created_at, product_media(public_url, is_featured, kind, sort_order), product_categories(category_id), product_variants(options, enabled, price_minor, compare_at_price_minor)",
        )
        .eq("status", "active")
        .eq("online_store_published", true)
        .order("created_at", { ascending: false }),
      supabase.from("categories").select("id, slug"),
      supabase.from("subcategories").select("id, slug, name"),
    ]);

    if (prodRes.error) {
      if (!isMissingTable(prodRes.error)) {
        console.error("[storefront-products] Failed to load published products:", prodRes.error.code, prodRes.error.message);
      }
      return [];
    }

    const catSlugById = new Map<string, CollectionSlug>();
    for (const c of catRes.data ?? []) {
      catSlugById.set(c.id, c.slug as CollectionSlug);
    }

    const subById = new Map<string, { slug: string; name: string }>();
    for (const s of subRes.data ?? []) {
      subById.set(s.id, { slug: s.slug, name: s.name });
    }

    return (prodRes.data ?? []).flatMap((row): CollectionProduct[] => {
      const primaryCatSlug = row.primary_category_id ? catSlugById.get(row.primary_category_id) : undefined;
      if (!primaryCatSlug) return [];

      const subRow = row.primary_subcategory_id ? subById.get(row.primary_subcategory_id) : undefined;
      const resolvedLabel =
        subRow?.slug
          ? (getSubcategoryLabel(primaryCatSlug, subRow.slug) ?? subRow.name)
          : (subRow?.name ?? "All");

      const mediaList = Array.isArray(row.product_media) ? [...row.product_media] : [];
      mediaList.sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
      const featuredImg =
        mediaList.find((m: any) => m.is_featured && m.kind === "image")?.public_url ??
        mediaList.find((m: any) => m.kind === "image")?.public_url ??
        "/assets/megamenu/rings-solitaire.jpg";

      const extraCats = Array.isArray(row.product_categories)
        ? row.product_categories.flatMap((pc: any) => {
            const extraSlug = catSlugById.get(pc.category_id);
            return extraSlug && extraSlug !== primaryCatSlug ? [{ category: extraSlug }] : [];
          })
        : [];

      const rawVariants = Array.isArray(row.product_variants) ? row.product_variants : [];
      const metalColors = new Set<string>();
      const metalPurities = new Set<string>();
      const diamondClarities = new Set<string>();
      for (const v of rawVariants) {
        if (v.enabled === false || !v.options || typeof v.options !== "object") continue;
        for (const [k, val] of Object.entries(v.options as Record<string, string>)) {
          const lk = k.toLowerCase();
          if (lk.includes("color") && val) metalColors.add(val);
          if ((lk.includes("purity") || lk.includes("karat")) && val) metalPurities.add(val);
          if (lk.includes("clarity") && val) diamondClarities.add(val);
        }
      }

      const storedVo = (row.variant_options ?? {}) as ProductVariantOptions;
      const variantOptions: ProductVariantOptions = {
        ...storedVo,
        ...(metalColors.size ? { metalColors: [...metalColors] } : {}),
        ...(metalPurities.size ? { metalPurities: [...metalPurities] } : {}),
        ...(diamondClarities.size ? { diamondClarities: [...diamondClarities] } : {}),
      };

      const enabledPricedVariants = rawVariants
        .filter((v: any) => v.enabled !== false && Number(v.price_minor ?? 0) > 0)
        .sort((a: any, b: any) => Number(a.price_minor) - Number(b.price_minor));
      const lowestVariant = enabledPricedVariants[0];

      const parentPriceMinor = Number(row.price_minor ?? 0);
      const effectivePriceMinor = parentPriceMinor > 0 ? parentPriceMinor : Number(lowestVariant?.price_minor ?? 0);
      const price = effectivePriceMinor / 100;

      const parentCompareMinor =
        row.compare_at_price_minor !== null && row.compare_at_price_minor !== undefined
          ? Number(row.compare_at_price_minor)
          : null;
      const variantCompareMinor =
        lowestVariant?.compare_at_price_minor !== null && lowestVariant?.compare_at_price_minor !== undefined
          ? Number(lowestVariant.compare_at_price_minor)
          : null;
      const effectiveCompareMinor =
        parentPriceMinor > 0
          ? parentCompareMinor
          : (parentCompareMinor && parentCompareMinor > effectivePriceMinor ? parentCompareMinor : variantCompareMinor);
      const compareAt =
        effectiveCompareMinor !== null && effectiveCompareMinor > 0
          ? effectiveCompareMinor / 100
          : undefined;

      return [
        {
          slug: row.slug,
          name: row.title,
          price,
          ...(compareAt && compareAt > price ? { compareAtPrice: compareAt } : {}),
          category: resolvedLabel,
          image: featuredImg,
          studio: false,
          collectionSlug: primaryCatSlug,
          primaryCategory: primaryCatSlug,
          primarySubcategory: subRow?.slug,
          jewelleryType: (row.jewellery_type ?? undefined) as JewelleryType | undefined,
          additionalCategories: extraCats,
          specifications: (row.specifications ?? {}) as ProductSpecifications,
          variantOptions,
        },
      ];
    });
  },
  ["public-storefront-products-v2"],
  {
    tags: ["storefront-products"],
    revalidate: 120,
  },
);

export async function getPublishedCollectionProducts(
  collectionSlug: CollectionSlug,
): Promise<CollectionProduct[]> {
  const allLive = await fetchPublishedProductsCached();
  return allLive.filter(
    (p) =>
      p.primaryCategory === collectionSlug ||
      p.collectionSlug === collectionSlug ||
      Boolean(p.additionalCategories?.some((extra) => extra.category === collectionSlug)),
  );
}
