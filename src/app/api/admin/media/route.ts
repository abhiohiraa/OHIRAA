import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { localAssets } from "@/lib/admin/studio/media-source";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const ALLOWED_VIDEO_TYPES = new Set(["video/mp4", "video/webm", "video/quicktime"]);
const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 MB

function safeFileName(name: string): string {
  const base = name.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
  return base || "asset";
}

export async function GET() {
  const { supabase, errorResponse } = await requireAdminApi({ permission: "media:read" });
  if (errorResponse || !supabase) return errorResponse;

  const assets = await localAssets();
  const library = assets.map((asset) => ({
    path: asset.path,
    name: asset.name,
    group: asset.group,
    kind: asset.type,
    bytes: asset.bytes,
    source: "local" as const,
  }));

  let uploaded: {
    path: string;
    storagePath: string;
    name: string;
    group: string;
    kind: "image" | "video";
    bytes: number;
    source: "supabase";
  }[] = [];

  const { data, error } = await supabase.storage
    .from("product-media")
    .list("uploads", { limit: 100, sortBy: { column: "created_at", order: "desc" } });

  if (!error && data) {
    uploaded = data
      .filter((f) => f.name && !f.name.startsWith("."))
      .map((f) => {
        const storagePath = `uploads/${f.name}`;
        const { data: pub } = supabase.storage.from("product-media").getPublicUrl(storagePath);
        const isVideo = /\.(mp4|webm|mov)$/i.test(f.name);
        return {
          path: pub.publicUrl,
          storagePath,
          name: f.name,
          group: "uploaded",
          kind: isVideo ? "video" : "image",
          bytes: Number((f.metadata as { size?: number } | null)?.size ?? 0),
          source: "supabase" as const,
        };
      });
  }

  return NextResponse.json({ uploaded, library });
}

export async function POST(request: Request) {
  const { supabase, errorResponse } = await requireAdminApi({ permission: "media:write" });
  if (errorResponse || !supabase) return errorResponse;

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file received." }, { status: 400 });
  }

  const isImage = ALLOWED_IMAGE_TYPES.has(file.type);
  const isVideo = ALLOWED_VIDEO_TYPES.has(file.type);
  if (!isImage && !isVideo) {
    return NextResponse.json(
      { error: "Unsupported file format. Upload JPG, PNG, WEBP, AVIF, MP4, WEBM, or MOV." },
      { status: 415 },
    );
  }
  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "File exceeds the 15 MB upload limit." },
      { status: 413 },
    );
  }

  const storagePath = `uploads/${Date.now()}-${safeFileName(file.name)}`;
  const arrayBuffer = await file.arrayBuffer();

  const { error } = await supabase.storage
    .from("product-media")
    .upload(storagePath, arrayBuffer, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    return NextResponse.json({ error: error.message || "Upload failed." }, { status: 400 });
  }

  const { data: pub } = supabase.storage.from("product-media").getPublicUrl(storagePath);

  return NextResponse.json({
    path: pub.publicUrl,
    storagePath,
    name: file.name,
    kind: isVideo ? "video" : "image",
    mimeType: file.type,
    byteSize: file.size,
  });
}
