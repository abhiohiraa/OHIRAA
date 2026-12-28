import { NextResponse } from "next/server";
import { requireStoriesAdmin, revalidateStories } from "@/lib/stories/auth-guard";

export async function POST(request: Request) {
  const { supabase, errorResponse } = await requireStoriesAdmin();
  if (errorResponse || !supabase) return errorResponse;

  const body = await request.json().catch(() => null);
  const title = String(body?.title ?? "").trim();
  const videoUrl = String(body?.videoUrl ?? "").trim();

  if (!title || !videoUrl) {
    return NextResponse.json({ error: "Reel title and video are required." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("shoppable_reels")
    .insert({
      title,
      description: String(body?.description ?? "").trim(),
      video_url: videoUrl,
      thumbnail_url: String(body?.thumbnailUrl ?? "").trim(),
      category_id: body?.categoryId || null,
      duration_seconds:
        body?.durationSeconds !== null && body?.durationSeconds !== undefined && body?.durationSeconds !== ""
          ? Number(body.durationSeconds)
          : null,
      featured: Boolean(body?.featured),
      show_on_homepage: body?.showOnHomepage !== false,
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
    await supabase.from("reel_products").insert(
      productIds.map((productId, idx) => ({
        reel_id: data.id,
        product_id: productId,
        sort_order: idx,
      })),
    );
  }

  revalidateStories();
  return NextResponse.json({ reel: data });
}

export async function PATCH(request: Request) {
  const { supabase, errorResponse } = await requireStoriesAdmin();
  if (errorResponse || !supabase) return errorResponse;

  const body = await request.json().catch(() => null);

  if (Array.isArray(body?.ids) && ["draft", "published", "archived"].includes(body?.status)) {
    const { error } = await supabase
      .from("shoppable_reels")
      .update({ status: body.status })
      .in("id", body.ids);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    revalidateStories();
    return NextResponse.json({ ok: true });
  }

  const id = String(body?.id ?? "").trim();
  if (!id) return NextResponse.json({ error: "Reel ID is required." }, { status: 400 });

  const patch: Record<string, unknown> = {};
  if (typeof body.title === "string") patch.title = body.title.trim();
  if (typeof body.description === "string") patch.description = body.description.trim();
  if (typeof body.videoUrl === "string") patch.video_url = body.videoUrl.trim();
  if (typeof body.thumbnailUrl === "string") patch.thumbnail_url = body.thumbnailUrl.trim();
  if ("categoryId" in body) patch.category_id = body.categoryId || null;
  if ("durationSeconds" in body) {
    patch.duration_seconds =
      body.durationSeconds !== null && body.durationSeconds !== "" ? Number(body.durationSeconds) : null;
  }
  if (typeof body.featured === "boolean") patch.featured = body.featured;
  if (typeof body.showOnHomepage === "boolean") patch.show_on_homepage = body.showOnHomepage;
  if (body.sortOrder !== undefined) patch.sort_order = Number(body.sortOrder) || 0;
  if (["draft", "published", "archived"].includes(body.status)) patch.status = body.status;
  if ("startsAt" in body) patch.starts_at = body.startsAt || null;
  if ("endsAt" in body) patch.ends_at = body.endsAt || null;

  const { data, error } = await supabase
    .from("shoppable_reels")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  if (Array.isArray(body.productIds)) {
    await supabase.from("reel_products").delete().eq("reel_id", id);
    const productIds = body.productIds.filter(
      (pid: unknown): pid is string => typeof pid === "string" && pid.length > 0,
    );
    if (productIds.length > 0) {
      await supabase.from("reel_products").insert(
        productIds.map((productId: string, idx: number) => ({
          reel_id: id,
          product_id: productId,
          sort_order: idx,
        })),
      );
    }
  }

  revalidateStories();
  return NextResponse.json({ reel: data });
}

export async function DELETE(request: Request) {
  const { supabase, errorResponse } = await requireStoriesAdmin();
  if (errorResponse || !supabase) return errorResponse;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (id) {
    const { error } = await supabase.from("shoppable_reels").delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    revalidateStories();
    return NextResponse.json({ deleted: true });
  }

  const body = await request.json().catch(() => null);
  if (Array.isArray(body?.ids) && body.ids.length > 0) {
    const { error } = await supabase.from("shoppable_reels").delete().in("id", body.ids);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    revalidateStories();
    return NextResponse.json({ deleted: true });
  }

  return NextResponse.json({ error: "Reel ID is required." }, { status: 400 });
}
