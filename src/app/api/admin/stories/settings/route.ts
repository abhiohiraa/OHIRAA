import { NextResponse } from "next/server";
import { requireStoriesAdmin, revalidateStories } from "@/lib/stories/auth-guard";

export async function PATCH(request: Request) {
  const { supabase, errorResponse } = await requireStoriesAdmin("stories:settings");
  if (errorResponse || !supabase) return errorResponse;

  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid settings payload." }, { status: 400 });

  const { data, error } = await supabase
    .from("homepage_story_settings")
    .upsert({
      id: 1,
      enabled: body.enabled !== false,
      stories_heading: String(body.storiesHeading ?? "Stories").trim() || "Stories",
      reels_heading: String(body.reelsHeading ?? "Watch & Buy").trim() || "Watch & Buy",
      subtitle: String(body.subtitle ?? "").trim(),
      max_visible_reels: Math.min(24, Math.max(1, Number(body.maxVisibleReels ?? 8) || 8)),
      background_theme:
        body.backgroundTheme === "ivory" || body.backgroundTheme === "linen"
          ? body.backgroundTheme
          : "white",
      show_stories: body.showStories !== false,
      show_reels: body.showReels !== false,
      autoplay: body.autoplay !== false,
      show_controls: body.showControls !== false,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  revalidateStories();
  return NextResponse.json({ settings: data });
}
