import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi, type AdminPermission } from "@/lib/admin/auth";

export async function requireStoriesAdmin(permission: AdminPermission = "stories") {
  const { supabase, errorResponse } = await requireAdminApi({ permission });
  if (errorResponse || !supabase) {
    return { supabase: null, errorResponse };
  }

  const { error: probeError } = await supabase.from("story_categories").select("id").limit(1);
  if (probeError && (probeError.code === "PGRST205" || probeError.code === "42P01")) {
    return {
      supabase: null,
      errorResponse: NextResponse.json(
        { error: "Stories & Reels SQL migration has not been run yet." },
        { status: 503 },
      ),
    };
  }

  return { supabase, errorResponse: null };
}

export function revalidateStories() {
  revalidateTag("stories", "max");
  revalidatePath("/");
  revalidatePath("/admin/stories");
  revalidatePath("/admin/stories/reels/new");
}

export function slugifyStoryName(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
