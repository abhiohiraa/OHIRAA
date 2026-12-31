import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import {
  validateProductForDraft,
  validateProductForPublish,
  type AdminProduct,
} from "@/lib/admin/services/products";
import {
  getAdminProduct,
  serializeProductPayload,
} from "@/lib/admin/services/supabase-products";

function revalidateAll(slug?: string) {
  revalidateTag("storefront-products", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/search");
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  if (slug) revalidatePath(`/products/${slug}`);
  revalidatePath("/rings", "layout");
  revalidatePath("/necklaces", "layout");
  revalidatePath("/bracelets", "layout");
  revalidatePath("/earrings", "layout");
  revalidatePath("/for-him", "layout");
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { errorResponse } = await requireAdminApi({ permission: "products:read" });
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const result = await getAdminProduct(id);
  if (!result.product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json(result);
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { supabase, errorResponse } = await requireAdminApi({ permission: "products:write" });
  if (errorResponse || !supabase) return errorResponse;

  const { id } = await context.params;

  let body: { product?: AdminProduct; action?: "archive" | "publish" | "draft" };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  if (body.action === "archive" && !body.product) {
    const { data, error } = await supabase
      .from("products")
      .update({ status: "archived", online_store_published: false })
      .eq("id", id)
      .select("id, slug")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    revalidateAll(data.slug);
    return NextResponse.json({ id: data.id, status: "archived", message: "Product archived." });
  }

  if (!body.product) {
    return NextResponse.json({ error: "Missing product payload." }, { status: 400 });
  }

  const nextProduct: AdminProduct = {
    ...body.product,
    id: body.product.id || id,
    status:
      body.action === "publish"
        ? "active"
        : body.action === "draft"
          ? "draft"
          : (body.product.status ?? "draft"),
    onlineStorePublished:
      body.action === "publish"
        ? true
        : body.action === "draft"
          ? false
          : body.product.onlineStorePublished,
  };

  const errors =
    nextProduct.status === "active" && nextProduct.onlineStorePublished
      ? validateProductForPublish(nextProduct)
      : validateProductForDraft(nextProduct);

  if (errors.length > 0) {
    return NextResponse.json({ error: errors[0], errors }, { status: 422 });
  }

  const payload = serializeProductPayload(nextProduct);
  const { data: savedId, error } = await supabase.rpc("save_product_atomic", {
    p_payload: payload,
  });

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "A product with this URL slug or variant SKU already exists." },
        { status: 409 },
      );
    }
    return NextResponse.json({ error: error.message || "Unable to update product." }, { status: 400 });
  }

  revalidateAll(payload.slug);

  return NextResponse.json({
    id: savedId,
    slug: payload.slug,
    status: payload.status,
    onlineStorePublished: payload.online_store_published,
    message:
      payload.status === "active" && payload.online_store_published
        ? "Changes saved and published to the storefront."
        : "Product changes saved.",
  });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { supabase, errorResponse } = await requireAdminApi({ permission: "products:delete" });
  if (errorResponse || !supabase) return errorResponse;

  const { id } = await context.params;

  const { data: existing } = await supabase
    .from("products")
    .select("slug, product_variants(order_references)")
    .eq("id", id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const hasOrders = Array.isArray(existing.product_variants) &&
    existing.product_variants.some((v: { order_references?: number }) => (v.order_references ?? 0) > 0);

  if (hasOrders) {
    const { error } = await supabase
      .from("products")
      .update({ status: "archived", online_store_published: false })
      .eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    revalidateAll(existing.slug);
    return NextResponse.json({
      archived: true,
      message: "Product has order history, so it was archived instead of deleted.",
    });
  }

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidateAll(existing.slug);
  return NextResponse.json({ deleted: true, message: "Product deleted." });
}
