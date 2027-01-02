import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { supabase, errorResponse } = await requireAdminApi({ permission: "products:read" });
  if (errorResponse) return errorResponse;
  if (!supabase) return NextResponse.json({ error:"Database connection unavailable." }, { status:503 });
  const params = new URL(request.url).searchParams;
  if (params.get("categories") === "1") {
    const [categoryResult,subcategoryResult,collectionResult] = await Promise.all([
      supabase.from("categories").select("id,name,slug").eq("is_active", true).order("display_order"),
      supabase.from("subcategories").select("id,category_id,name,slug").eq("is_active", true).order("display_order"),
      supabase.from("collections").select("id,title,slug").eq("status", "active").order("display_order"),
    ]);
    if (categoryResult.error || subcategoryResult.error || collectionResult.error) return NextResponse.json({ error:"Could not load catalog filters." }, { status:500 });
    return NextResponse.json({ categories:categoryResult.data ?? [],subcategories:subcategoryResult.data ?? [],collections:collectionResult.data ?? [] });
  }
  const query = (params.get("q") ?? "").trim().slice(0, 100);
  const category = params.get("category");
  const subcategory = params.get("subcategory");
  const collection = params.get("collection");
  const page = Math.max(0, Number(params.get("page") ?? 0) || 0);
  const size = 20;
  let requestQuery = supabase.from("products").select("id,slug,title,base_sku,status,online_store_published,price_minor,primary_category_id,product_media(public_url,alt_text,kind,is_featured,sort_order)", { count: "exact" });
  if (query) {
    const term = query.replace(/[,%()]/g, " ");
    const { data: variantRows } = await supabase.from("product_variants").select("product_id").ilike("sku", `%${term}%`).limit(100);
    const variantIds = [...new Set((variantRows ?? []).map(row => row.product_id))];
    requestQuery = requestQuery.or(`title.ilike.%${term}%,base_sku.ilike.%${term}%${variantIds.length ? `,id.in.(${variantIds.join(",")})` : ""}`);
  }
  if (category && category !== "all") {
    const { data: match } = await supabase.from("categories").select("id").eq("slug", category).maybeSingle();
    if (match?.id) requestQuery = requestQuery.eq("primary_category_id", match.id);
  }
  if (subcategory && subcategory !== "all") {
    let subcategoryQuery = supabase.from("subcategories").select("id").eq("slug", subcategory);
    if (category && category !== "all") {
      const { data: categoryRow } = await supabase.from("categories").select("id").eq("slug", category).maybeSingle();
      if (categoryRow?.id) subcategoryQuery = subcategoryQuery.eq("category_id", categoryRow.id);
    }
    const { data: match } = await subcategoryQuery.limit(1).maybeSingle();
    if (match?.id) requestQuery = requestQuery.eq("primary_subcategory_id", match.id);
  }
  if (collection && collection !== "all") {
    const { data: match } = await supabase.from("collections").select("id").eq("slug", collection).maybeSingle();
    if (match?.id) {
      const { data: links, error: linkError } = await supabase.from("product_collections").select("product_id").eq("collection_id", match.id);
      if (linkError) return NextResponse.json({ error:"Could not filter by collection." }, { status:500 });
      const productIds = (links ?? []).map(item => item.product_id);
      if (!productIds.length) return NextResponse.json({ products:[],total:0,page,pageSize:size });
      requestQuery = requestQuery.in("id", productIds);
    }
  }
  const { data, count, error } = await requestQuery.order("updated_at", { ascending: false }).range(page * size, page * size + size - 1);
  if (error) return NextResponse.json({ error: "Could not search catalog products." }, { status: 500 });
  const products = (data ?? []).map((row: any) => {
    const media = Array.isArray(row.product_media) ? [...row.product_media].sort((a: any, b: any) => Number(b.is_featured) - Number(a.is_featured) || (a.sort_order ?? 0) - (b.sort_order ?? 0)) : [];
    return { id: row.id, slug: row.slug, title: row.title, sku: row.base_sku ?? "", status: row.status, published: row.status === "active" && row.online_store_published,
      price: Number(row.price_minor ?? 0) / 100, categoryId: row.primary_category_id, image: media.find((item: any) => item.kind === "image")?.public_url ?? "" };
  });
  return NextResponse.json({ products, total: count ?? 0, page, pageSize: size });
}
