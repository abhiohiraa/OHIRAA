import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdminApi } from "@/lib/admin/auth";
import { sanitizeRichTextHtml } from "@/lib/sanitize-html";

export const dynamic = "force-dynamic";

function isUuid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export async function GET() {
  const { supabase, errorResponse } = await requireAdminApi({ permission: "blog" });
  if (errorResponse) return errorResponse;
  if (!supabase) return NextResponse.json({ error:"Database connection unavailable." }, { status:503 });
  const { data, error } = await supabase.from("blog_posts").select("id,slug,title,status,document,published_at,updated_at,created_at").order("updated_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Could not load blog posts. Apply the blog CMS migration first." }, { status: 503 });
  return NextResponse.json({ posts: data ?? [] });
}

export async function POST(request: Request) {
  const { supabase, ctx, errorResponse } = await requireAdminApi({ permission: "blog" });
  if (errorResponse) return errorResponse;
  if (!supabase || !ctx.userId) return NextResponse.json({ error:"Database connection unavailable." }, { status:503 });
  let body: any;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const doc = body?.document;
  if (!doc || typeof doc !== "object" || typeof doc.title !== "string" || typeof doc.slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(doc.slug)) {
    return NextResponse.json({ error: "Enter a title and valid URL slug." }, { status: 400 });
  }
  if (JSON.stringify(doc).length > 1_000_000) return NextResponse.json({ error: "This article is too large to save." }, { status: 413 });
  const status = body.status === "published" ? "published" : body.status === "archived" ? "archived" : "draft";
  const safeDoc = { ...doc, contentHtml: typeof doc.contentHtml === "string" ? sanitizeRichTextHtml(doc.contentHtml) : "" };
  const allProductIds = [...new Set([...(Array.isArray(doc.blocks) ? doc.blocks : []).flatMap((block: any) => Array.isArray(block.productIds) ? block.productIds : []), ...(Array.isArray(doc.shopLook?.productIds) ? doc.shopLook.productIds : [])])];
  const productIds = allProductIds.filter(isUuid);
  if (allProductIds.length !== productIds.length) return NextResponse.json({ error: "One or more selected products are no longer available in the connected catalog." }, { status: 400 });
  if (status === "published" && productIds.length) {
    const { data: eligible, error } = await supabase.from("products").select("id").in("id", productIds).eq("status", "active").eq("online_store_published", true);
    if (error || (eligible?.length ?? 0) !== productIds.length) return NextResponse.json({ error: "Only active, published products can appear in a published blog." }, { status: 400 });
  }
  const existing = isUuid(doc.id) ? await supabase.from("blog_posts").select("slug,status,published_at").eq("id", doc.id).maybeSingle() : { data:null };
  const values = { slug: doc.slug, title: doc.title.trim(), status, document: safeDoc, updated_by: ctx.userId,
    published_at: status === "published" ? existing.data?.published_at ?? new Date().toISOString() : null };
  const query = isUuid(doc.id)
    ? supabase.from("blog_posts").update(values).eq("id", doc.id).select("id,slug,title,status,document,published_at,updated_at,created_at").single()
    : supabase.from("blog_posts").insert({ ...values, created_by: ctx.userId }).select("id,slug,title,status,document,published_at,updated_at,created_at").single();
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.code === "23505" ? "That URL slug is already in use." : "Could not save this blog." }, { status: error.code === "23505" ? 409 : 500 });
  if (existing.data?.status === "published" && existing.data.slug !== data.slug) {
    const { error: redirectError } = await supabase.from("blog_slug_redirects").upsert({ old_slug:existing.data.slug,new_slug:data.slug }, { onConflict:"old_slug" });
    if (redirectError) return NextResponse.json({ error:"The post saved, but its old published URL could not be redirected." }, { status:500 });
  }
  await supabase.from("blog_post_products").delete().eq("blog_post_id", data.id);
  const refs = [
    ...(Array.isArray(doc.blocks) ? doc.blocks : []).flatMap((block: any, blockIndex: number) =>
      (Array.isArray(block.productIds) ? block.productIds : []).map((productId: string, order: number) => ({ blog_post_id: data.id, block_id: String(block.id ?? blockIndex), product_id: productId, sort_order: order, display_settings: { type: block.type, layout: block.layout, heading: block.heading, text: block.text, showPrice: block.showPrice, columns: block.columns } }))),
    ...(doc.shopLook?.enabled && Array.isArray(doc.shopLook.productIds) ? doc.shopLook.productIds.map((productId: string, order: number) => ({ blog_post_id:data.id,block_id:"shop-look",product_id:productId,sort_order:order,display_settings:{ type:"shopLook",heading:doc.shopLook.heading,text:doc.shopLook.description,showPrice:doc.shopLook.showPrice,columns:doc.shopLook.columns } })) : []),
  ];
  if (refs.length) {
    const { error: refError } = await supabase.from("blog_post_products").insert(refs);
    if (refError) return NextResponse.json({ error: "The article saved, but its product references could not be updated." }, { status: 500 });
  }
  revalidatePath("/blog"); revalidatePath(`/blog/${data.slug}`); revalidatePath("/sitemap.xml"); revalidateTag("blogs", "max");
  return NextResponse.json({ post: data });
}

export async function DELETE(request: Request) {
  const { supabase, errorResponse } = await requireAdminApi({ permission: "blog" });
  if (errorResponse) return errorResponse;
  if (!supabase) return NextResponse.json({ error:"Database connection unavailable." }, { status:503 });
  const id = new URL(request.url).searchParams.get("id");
  if (!isUuid(id)) return NextResponse.json({ error: "Invalid blog ID." }, { status: 400 });
  const { error } = await supabase.from("blog_posts").delete().eq("id", id);
  if (error) return NextResponse.json({ error: "Could not delete this blog." }, { status: 500 });
  revalidatePath("/blog"); revalidatePath("/sitemap.xml"); revalidateTag("blogs", "max");
  return NextResponse.json({ ok: true });
}
