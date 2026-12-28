import { NextResponse } from "next/server";
import { requireStoriesAdmin } from "@/lib/stories/auth-guard";

const ALLOWED_FOLDERS = new Set([
  "stories/covers",
  "stories/images",
  "stories/videos",
  "reels/thumbnails",
  "reels/videos",
]);
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const ALLOWED_VIDEO_TYPES = new Set(["video/mp4", "video/webm", "video/quicktime"]);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

function sanitizeName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "media";
}

export async function POST(request: Request) {
  const { supabase, errorResponse } = await requireStoriesAdmin();
  if (errorResponse || !supabase) return errorResponse;

  const body = await request.json().catch(() => null);
  const folder = String(body?.folder ?? "");
  const fileName = sanitizeName(String(body?.fileName ?? "media"));
  const contentType = String(body?.contentType ?? "");
  const fileSize = Number(body?.fileSize ?? 0);

  if (!ALLOWED_FOLDERS.has(folder)) {
    return NextResponse.json({ error: "Invalid upload folder." }, { status: 400 });
  }
  const isImage = ALLOWED_IMAGE_TYPES.has(contentType);
  const isVideo = ALLOWED_VIDEO_TYPES.has(contentType);
  if (!isImage && !isVideo) {
    return NextResponse.json(
      { error: "Unsupported format. Upload JPG, PNG, WEBP, AVIF, MP4, WEBM, or MOV." },
      { status: 415 },
    );
  }
  if ((isImage && fileSize > MAX_IMAGE_BYTES) || (isVideo && fileSize > MAX_VIDEO_BYTES)) {
    return NextResponse.json(
      { error: isVideo ? "Video exceeds 50 MB limit." : "Image exceeds 10 MB limit." },
      { status: 413 },
    );
  }

  const storagePath = `${folder}/${Date.now()}-${fileName}`;
  const { data, error } = await supabase.storage
    .from("stories-media")
    .createSignedUploadUrl(storagePath);

  if (error || !data?.signedUrl) {
    return NextResponse.json(
      { error: error?.message || "Could not create signed upload URL." },
      { status: 400 },
    );
  }

  const { data: pub } = supabase.storage.from("stories-media").getPublicUrl(storagePath);

  return NextResponse.json({
    signedUrl: data.signedUrl,
    token: data.token,
    storagePath,
    publicUrl: pub.publicUrl,
    kind: isVideo ? "video" : "image",
  });
}
