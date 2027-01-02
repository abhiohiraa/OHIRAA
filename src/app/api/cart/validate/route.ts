import { NextResponse } from "next/server";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import { resolveVariantMediaGallery } from "@/lib/product-media-resolver";

type ValidateItemInput = {
  id: string;
  productSlug?: string;
  variantId?: string;
  sku?: string;
  quantity: number;
};

type ValidateItemResult = {
  id: string;
  available: boolean;
  price?: number;
  name?: string;
  image?: string;
  maxQuantity?: number | null;
  reason?: string;
};

/**
 * Authoritative server-side cart validation for live Supabase products.
 * Never trusts client-submitted prices or stock flags.
 */
export async function POST(request: Request) {
  let body: { items?: ValidateItemInput[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const items = Array.isArray(body.items) ? body.items : [];
  const liveItems = items.filter((i) => i.productSlug || i.variantId);
  if (liveItems.length === 0) {
    return NextResponse.json({ items: [] as ValidateItemResult[] });
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return NextResponse.json({ items: [] as ValidateItemResult[] });
  }

  const slugs = [...new Set(liveItems.map((i) => i.productSlug).filter(Boolean) as string[])];
  const { data: products, error } = await supabase
    .from("products")
    .select(
      "id, slug, title, price_minor, status, online_store_published, track_inventory, inventory_quantity, continue_selling, product_media(public_url, alt_text, kind, is_featured, sort_order, variant_option_key, variant_option_value), product_variants(id, combination_key, options, sku, price_minor, track_inventory, inventory_quantity, continue_selling, image_url, enabled)",
    )
    .in("slug", slugs);

  if (error) {
    return NextResponse.json({ error: "Unable to verify cart availability right now." }, { status: 500 });
  }

  const bySlug = new Map((products ?? []).map((p) => [p.slug, p]));
  const results: ValidateItemResult[] = [];

  for (const reqItem of liveItems) {
    if (!reqItem.productSlug) continue;
    const prod = bySlug.get(reqItem.productSlug);
    if (!prod || prod.status !== "active" || !prod.online_store_published) {
      results.push({
        id: reqItem.id,
        available: false,
        maxQuantity: 0,
        reason: "This piece is no longer available.",
      });
      continue;
    }

    const rawVariants = Array.isArray(prod.product_variants) ? prod.product_variants : [];
    const matchedVariant = reqItem.variantId
      ? rawVariants.find((v: any) => v.id === reqItem.variantId)
      : reqItem.sku
        ? rawVariants.find((v: any) => String(v.sku ?? "").toLowerCase() === reqItem.sku!.toLowerCase())
        : undefined;

    if (reqItem.variantId && (!matchedVariant || matchedVariant.enabled === false)) {
      results.push({
        id: reqItem.id,
        available: false,
        name: prod.title,
        maxQuantity: 0,
        reason: "This selected variant is no longer available.",
      });
      continue;
    }

    const media = (Array.isArray(prod.product_media) ? [...prod.product_media] : [])
      .sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      .map((m: any) => ({
        url: m.public_url,
        alt: m.alt_text || prod.title,
        kind: (m.kind === "video" ? "video" : "image") as "image" | "video",
        isFeatured: Boolean(m.is_featured),
        variantOptionKey: m.variant_option_key ?? undefined,
        variantOptionValue: m.variant_option_value ?? undefined,
      }));

    const resolvedGallery = resolveVariantMediaGallery(media, {
      selectedOptions: (matchedVariant?.options ?? undefined) as Record<string, string> | undefined,
      variantComboKey: matchedVariant?.combination_key ?? undefined,
      variantImageUrl: matchedVariant?.image_url ?? undefined,
    });

    if (matchedVariant) {
      const price = Number(matchedVariant.price_minor ?? 0) / 100;
      const track = Boolean(matchedVariant.track_inventory);
      const qty = Number(matchedVariant.inventory_quantity ?? 0);
      const cont = Boolean(matchedVariant.continue_selling);
      const purchasable = !track || qty > 0 || cont;
      const maxQty = track && !cont ? qty : null;
      const enoughStock = !track || cont || qty >= reqItem.quantity;

      results.push({
        id: reqItem.id,
        available: purchasable && enoughStock,
        price,
        name: prod.title,
        image: resolvedGallery.items[0]?.url,
        maxQuantity: maxQty,
        reason: !purchasable
          ? "Out of stock."
          : !enoughStock
            ? `Only ${qty} available in stock.`
            : undefined,
      });
    } else {
      const price = Number(prod.price_minor ?? 0) / 100;
      const track = Boolean(prod.track_inventory);
      const qty = Number(prod.inventory_quantity ?? 0);
      const cont = Boolean(prod.continue_selling);
      const purchasable = !track || qty > 0 || cont;
      const maxQty = track && !cont ? qty : null;
      const enoughStock = !track || cont || qty >= reqItem.quantity;

      results.push({
        id: reqItem.id,
        available: purchasable && enoughStock,
        price,
        name: prod.title,
        image: resolvedGallery.items[0]?.url,
        maxQuantity: maxQty,
        reason: !purchasable
          ? "Out of stock."
          : !enoughStock
            ? `Only ${qty} available in stock.`
            : undefined,
      });
    }
  }

  return NextResponse.json({ items: results });
}
