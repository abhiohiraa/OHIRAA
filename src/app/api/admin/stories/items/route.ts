import { NextResponse } from "next/server";
import { requireStoriesAdmin, revalidateStories } from "@/lib/stories/auth-guard";

export async function POST(request: Request) {
  const { supabase, errorResponse } = await requireStoriesAdmin();
  if (errorResponse || !supabase) return errorResponse;

  const body = await request.json().catch(() => null);
  const title = String(body?.title ?? "").trim();
  const categoryId = String(body?.categoryId ?? "").trim();
  const mediaUrl = String(body?.mediaUrl ?? "").trim();
  const mediaType = body?.mediaType === "video" ? "video" : "image";

  if (!title || !categoryId || !mediaUrl) {
    return NextResponse.json(
      { error: "Title, category, and uploaded media are required." },
      { status: 400 },
    );
  }

  const { data, error } = await supabase
    .from("stories")
    .insert({
      category_id: categoryId,
      title,
      media_type: mediaType,
      media_url: mediaUrl,
      thumbnail_url: String(body?.thumbnailUrl ?? "").trim() || (mediaType === "image" ? mediaUrl : ""),
      description: String(body?.description ?? "").trim(),
      sort_order: Number(body?.sortOrder ?? 0) || 0,
      status: ["draft", "published", "archived"].includes(body?.status) ? body.status : "draft",
      starts_at: body?.startsAt || null,
      ends_at: body?.endsAt || null,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const productIds: string[] = Array.isArray(body?.productIds)
    ? body.productIds.filter((id: unknown): id is string => typeof id === "string" && id.length > 0)
    : [];

  if (productIds.length > 0) {
    await supabase.from("story_products").insert(
      productIds.map((productId, idx) => ({
        story_id: data.id,
        product_id: productId,
        sort_order: idx,
      })),
    );
  }

  revalidateStories();
  return NextResponse.json({ story: data });
}

export async function PATCH(request: Request) {
  const { supabase, errorResponse } = await requireStoriesAdmin();
  if (errorResponse || !supabase) return errorResponse;

  const body = await request.json().catch(() => null);

  // Bulk status update
  if (Array.isArray(body?.ids) && ["draft", "published", "archived"].includes(body?.status)) {
    const { error } = await supabase
      .from("stories")
      .update({ status: body.status })
      .in("id", body.ids);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    revalidateStories();
    return NextResponse.json({ ok: true });
  }

  const id = String(body?.id ?? "").trim();
  if (!id) return NextResponse.json({ error: "Story ID is required." }, { status: 400 });

  const patch: Record<string, unknown> = {};
  if (typeof body.title === "string") patch.title = body.title.trim();
  if (typeof body.categoryId === "string") patch.category_id = body.categoryId;
  if (body.mediaType === "image" || body.mediaType === "video") patch.media_type = body.mediaType;
  if (typeof body.mediaUrl === "string") patch.media_url = body.mediaUrl.trim();
  if (typeof body.thumbnailUrl === "string") patch.thumbnail_url = body.thumbnailUrl.trim();
  if (typeof body.description === "string") patch.description = body.description.trim();
  if (body.sortOrder !== undefined) patch.sort_order = Number(body.sortOrder) || 0;
  if (["draft", "published", "archived"].includes(body.status)) patch.status = body.status;
  if ("startsAt" in body) patch.starts_at = body.startsAt || null;
  if ("endsAt" in body) patch.ends_at = body.endsAt || null;

  const { data, error } = await supabase
    .from("stories")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  if (Array.isArray(body.productIds)) {
    await supabase.from("story_products").delete().eq("story_id", id);
    const productIds = body.productIds.filter(
      (pid: unknown): pid is string => typeof pid === "string" && pid.length > 0,
    );
    if (productIds.length > 0) {
      await supabase.from("story_products").insert(
        productIds.map((productId: string, idx: number) => ({
          story_id: id,
          product_id: productId,
          sort_order: idx,
        })),
      );
    }
  }

  revalidateStories();
  return NextResponse.json({ story: data });
}

export async function DELETE(request: Request) {
  const { supabase, errorResponse } = await requireStoriesAdmin();
  if (errorResponse || !supabase) return errorResponse;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (id) {
    const { error } = await supabase.from("stories").delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    revalidateStories();
    return NextResponse.json({ deleted: true });
  }

  const body = await request.json().catch(() => null);
  if (Array.isArray(body?.ids) && body.ids.length > 0) {
    const { error } = await supabase.from("stories").delete().in("id", body.ids);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    revalidateStories();
    return NextResponse.json({ deleted: true });
  }

  return NextResponse.json({ error: "Story ID is required." }, { status: 400 });
}
