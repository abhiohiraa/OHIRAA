import { NextResponse } from "next/server";
import { requireStoriesAdmin, revalidateStories, slugifyStoryName } from "@/lib/stories/auth-guard";

export async function POST(request: Request) {
  const { supabase, errorResponse } = await requireStoriesAdmin();
  if (errorResponse || !supabase) return errorResponse;

  const body = await request.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  const slug = slugifyStoryName(body?.slug || name);
  if (!name || !slug) {
    return NextResponse.json({ error: "Category name is required." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("story_categories")
    .insert({
      name,
      slug,
      cover_image_url: String(body?.coverImageUrl ?? "").trim(),
      description: String(body?.description ?? "").trim(),
      sort_order: Number(body?.sortOrder ?? 0) || 0,
      status: ["draft", "published", "archived"].includes(body?.status) ? body.status : "draft",
      starts_at: body?.startsAt || null,
      ends_at: body?.endsAt || null,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.code === "23505" ? "A category with this slug already exists." : error.message },
      { status: error.code === "23505" ? 409 : 400 },
    );
  }
  revalidateStories();
  return NextResponse.json({ category: data });
}

export async function PATCH(request: Request) {
  const { supabase, errorResponse } = await requireStoriesAdmin();
  if (errorResponse || !supabase) return errorResponse;

  const body = await request.json().catch(() => null);

  // Batch reorder support
  if (Array.isArray(body?.order)) {
    for (let i = 0; i < body.order.length; i++) {
      await supabase
        .from("story_categories")
        .update({ sort_order: i })
        .eq("id", body.order[i]);
    }
    revalidateStories();
    return NextResponse.json({ ok: true });
  }

  const id = String(body?.id ?? "").trim();
  if (!id) return NextResponse.json({ error: "Category ID is required." }, { status: 400 });

  const patch: Record<string, unknown> = {};
  if (typeof body.name === "string") patch.name = body.name.trim();
  if (typeof body.slug === "string") patch.slug = slugifyStoryName(body.slug);
  if (typeof body.coverImageUrl === "string") patch.cover_image_url = body.coverImageUrl.trim();
  if (typeof body.description === "string") patch.description = body.description.trim();
  if (body.sortOrder !== undefined) patch.sort_order = Number(body.sortOrder) || 0;
  if (["draft", "published", "archived"].includes(body.status)) patch.status = body.status;
  if ("startsAt" in body) patch.starts_at = body.startsAt || null;
  if ("endsAt" in body) patch.ends_at = body.endsAt || null;

  const { data, error } = await supabase
    .from("story_categories")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidateStories();
  return NextResponse.json({ category: data });
}

export async function DELETE(request: Request) {
  const { supabase, errorResponse } = await requireStoriesAdmin();
  if (errorResponse || !supabase) return errorResponse;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Category ID is required." }, { status: 400 });

  const { error } = await supabase.from("story_categories").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidateStories();
  return NextResponse.json({ deleted: true });
}
