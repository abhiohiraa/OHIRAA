import { createSupabaseServerClient } from "@/lib/supabase/server";
import { sanitizeRichTextHtml } from "@/lib/sanitize-html";
import type { CollectionSlug } from "@/lib/collection-catalogs";
import type { JewelleryType, ProductSpecifications } from "@/lib/product-attributes";

export type LiveStorefrontVariant = {
  id: string;
  options: Record<string, string>;
  sku: string;
  price: number;
  compareAtPrice?: number;
  trackInventory: boolean;
  inventoryQuantity: number;
  continueSelling: boolean;
  grossWeight?: number;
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
  const supabase = await createSupabaseServerClient();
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
  const supabase = await createSupabaseServerClient();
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
          imageUrl: v.image_url ?? undefined,
          enabled: v.enabled !== false,
        }))
    : [];

  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    shortDescription: data.short_description ?? "",
    descriptionHtml: sanitizeRichTextHtml(data.description_html ?? ""),
    categorySlug,
    subcategorySlug,
    subcategoryLabel,
    jewelleryType: (data.jewellery_type ?? undefined) as JewelleryType | undefined,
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
    specifications: (data.specifications ?? {}) as ProductSpecifications,
    media,
    variants,
    seoTitle: data.seo_title || undefined,
    metaDescription: data.meta_description || undefined,
  };
}
