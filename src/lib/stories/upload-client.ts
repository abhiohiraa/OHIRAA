import type { StoryUploadFolder } from "./types";

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const VIDEO_TYPES = new Set(["video/mp4", "video/webm", "video/quicktime"]);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

export async function uploadStoryMediaFile(
  file: File,
  folder: StoryUploadFolder,
  onProgress?: (percent: number) => void,
): Promise<{ publicUrl: string; storagePath: string; kind: "image" | "video" }> {
  const isImage = IMAGE_TYPES.has(file.type);
  const isVideo = VIDEO_TYPES.has(file.type);

  if (!isImage && !isVideo) {
    throw new Error("Unsupported file type. Use JPG, PNG, WEBP, AVIF, MP4, WEBM, or MOV.");
  }
  if (isImage && file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image exceeds the 10 MB limit.");
  }
  if (isVideo && file.size > MAX_VIDEO_BYTES) {
    throw new Error("Video exceeds the 50 MB limit. Export as H.264 MP4 for best compatibility.");
  }

  // 1. Request a signed upload URL from our authenticated admin endpoint
  const signRes = await fetch("/api/admin/stories/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      folder,
      fileName: file.name,
      contentType: file.type,
      fileSize: file.size,
    }),
  });
  const signData = await signRes.json();
  if (!signRes.ok || !signData.signedUrl || !signData.publicUrl) {
    throw new Error(signData.error || "Could not prepare upload.");
  }

  // 2. PUT the file directly from the browser to Supabase Storage (bypasses Vercel body limits)
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", signData.signedUrl);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error(`Storage upload failed (${xhr.status}).`));
    };
    xhr.onerror = () => reject(new Error("Network error during upload."));
    xhr.send(file);
  });

  return {
    publicUrl: signData.publicUrl,
    storagePath: signData.storagePath,
    kind: isVideo ? "video" : "image",
  };
}

export function detectVideoDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(Number.isFinite(video.duration) ? Math.round(video.duration) : null);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    video.src = url;
  });
}
