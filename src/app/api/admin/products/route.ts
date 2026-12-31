import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  validateProductForDraft,
  validateProductForPublish,
  type AdminProduct,
} from "@/lib/admin/services/products";
import { requireAdminApi } from "@/lib/admin/auth";
import {
  listAdminProducts,
  serializeProductPayload,
} from "@/lib/admin/services/supabase-products";

function revalidateStorefront(slug: string, category?: string) {
  revalidateTag("storefront-products", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/search");
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  revalidatePath(`/products/${slug}`);
  if (category) revalidatePath(`/${category}`, "layout");
  revalidatePath("/rings", "layout");
  revalidatePath("/necklaces", "layout");
  revalidatePath("/bracelets", "layout");
  revalidatePath("/earrings", "layout");
  revalidatePath("/for-him", "layout");
}

export async function GET() {
  const { errorResponse } = await requireAdminApi({ permission: "products:read" });
  if (errorResponse) return errorResponse;

  const result = await listAdminProducts();
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const { supabase, errorResponse } = await requireAdminApi({ permission: "products:write" });
  if (errorResponse || !supabase) return errorResponse;

  let body: { product?: AdminProduct; intent?: "draft" | "save" | "publish" };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  if (!body.product) {
    return NextResponse.json({ error: "Missing product payload." }, { status: 400 });
  }

  const intent = body.intent ?? "save";
  const product: AdminProduct = {
    ...body.product,
    status:
      intent === "publish"
        ? "active"
        : intent === "draft"
          ? "draft"
          : (body.product.status ?? "draft"),
    onlineStorePublished:
      intent === "publish"
        ? true
        : intent === "draft"
          ? false
          : body.product.onlineStorePublished,
  };

  const errors =
    product.status === "active" && product.onlineStorePublished
      ? validateProductForPublish(product)
      : validateProductForDraft(product);

  if (errors.length > 0) {
    return NextResponse.json({ error: errors[0], errors }, { status: 422 });
  }

  const payload = serializeProductPayload(product);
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
    return NextResponse.json({ error: error.message || "Unable to save product." }, { status: 400 });
  }

  revalidateStorefront(payload.slug, payload.category_slug ?? undefined);

  return NextResponse.json({
    id: savedId,
    slug: payload.slug,
    status: payload.status,
    onlineStorePublished: payload.online_store_published,
    message:
      payload.status === "active" && payload.online_store_published
        ? "Product published and synced to the storefront."
        : "Product saved as draft.",
  });
}
