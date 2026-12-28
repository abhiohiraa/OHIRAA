"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { detectVideoDuration, uploadStoryMediaFile } from "@/lib/stories/upload-client";
import type {
  LinkedProductSummary,
  ShoppableReel,
  StoryCategory,
  StoryPublishStatus,
} from "@/lib/stories/types";
import { formatUsd } from "@/lib/currency";
import { AdminFormField, AdminInput, AdminPageHeader, AdminSelect, AdminTextarea } from "../admin-ui";

type Props = {
  reel?: ShoppableReel;
  categories: StoryCategory[];
  availableProducts: LinkedProductSummary[];
  canWrite: boolean;
  onDone?: () => void;
};

export function ReelEditorForm({
  reel,
  categories,
  availableProducts,
  canWrite,
  onDone,
}: Props) {
  const router = useRouter();
  const [title, setTitle] = useState(reel?.title ?? "");
  const [description, setDescription] = useState(reel?.description ?? "");
  const [categoryId, setCategoryId] = useState(reel?.categoryId ?? "");
  const [status, setStatus] = useState<StoryPublishStatus>(reel?.status ?? "draft");
  const [videoUrl, setVideoUrl] = useState(reel?.videoUrl ?? "");
  const [thumbnailUrl, setThumbnailUrl] = useState(reel?.thumbnailUrl ?? "");
  const [durationSeconds, setDurationSeconds] = useState<number | null>(reel?.durationSeconds ?? null);
  const [featured, setFeatured] = useState(Boolean(reel?.featured));
  const [showOnHomepage, setShowOnHomepage] = useState(reel?.showOnHomepage !== false);
  const [sortOrder, setSortOrder] = useState(String(reel?.sortOrder ?? 0));
  const [startsAt, setStartsAt] = useState(reel?.startsAt ? reel.startsAt.slice(0, 16) : "");
  const [endsAt, setEndsAt] = useState(reel?.endsAt ? reel.endsAt.slice(0, 16) : "");
  const [productIds, setProductIds] = useState<string[]>(reel?.productIds ?? []);
  const [productQuery, setProductQuery] = useState("");
  const [videoProgress, setVideoProgress] = useState<number | null>(null);
  const [thumbProgress, setThumbProgress] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleVideoUpload(file: File | undefined) {
    if (!file) return;
    setError("");
    setVideoProgress(0);
    try {
      const [duration, uploaded] = await Promise.all([
        detectVideoDuration(file),
        uploadStoryMediaFile(file, "reels/videos", setVideoProgress),
      ]);
      setVideoUrl(uploaded.publicUrl);
      if (duration !== null) setDurationSeconds(duration);
      setVideoProgress(null);
    } catch (err) {
      setVideoProgress(null);
      setError((err as Error).message);
    }
  }

  async function handleThumbUpload(file: File | undefined) {
    if (!file) return;
    setError("");
    setThumbProgress(0);
    try {
      const uploaded = await uploadStoryMediaFile(file, "reels/thumbnails", setThumbProgress);
      setThumbnailUrl(uploaded.publicUrl);
      setThumbProgress(null);
    } catch (err) {
      setThumbProgress(null);
      setError((err as Error).message);
    }
  }

  function moveProduct(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= productIds.length) return;
    const next = [...productIds];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    setProductIds(next);
  }

  async function save(nextStatus: StoryPublishStatus) {
    if (saving) return;
    setError("");
    setNotice("");
    if (!title.trim() || !videoUrl.trim()) {
      setError("Reel title and video are required.");
      return;
    }
    if (!canWrite) {
      setError("Run the Stories & Reels SQL migration and sign in with an admin account to save.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/stories/reels", {
        method: reel?.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: reel?.id,
          title,
          description,
          categoryId: categoryId || null,
          videoUrl,
          thumbnailUrl,
          durationSeconds,
          featured,
          showOnHomepage,
          sortOrder: Number(sortOrder) || 0,
          status: nextStatus,
          startsAt: startsAt ? new Date(startsAt).toISOString() : null,
          endsAt: endsAt ? new Date(endsAt).toISOString() : null,
          productIds,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save reel.");
        return;
      }
      setStatus(nextStatus);
      setNotice(nextStatus === "published" ? "Reel published to the homepage." : "Reel saved as draft.");
      router.refresh();
      if (onDone) onDone();
      else router.push("/admin/stories");
    } catch {
      setError("Network error while saving reel.");
    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void save(status);
  }

  const productById = new Map(availableProducts.map((p) => [p.id, p]));
  const matchingProducts = availableProducts.filter((p) => {
    const q = productQuery.trim().toLowerCase();
    return (!q || p.title.toLowerCase().includes(q) || p.slug.includes(q)) && !productIds.includes(p.id);
  });

  return (
    <form onSubmit={handleSubmit} className="adm-shopify-form">
      {!onDone && (
        <AdminPageHeader
          title={reel ? "Edit Watch & Buy Reel" : "Add Watch & Buy Reel"}
          description="Upload a vertical 9:16 video and link existing OHIRAA products."
          icon="play"
          action={<Link href="/admin/stories" className="adm-secondary-button">← Back to Stories &amp; Reels</Link>}
        />
      )}

      {error && <div className="adm-error-banner" role="alert">{error}</div>}
      {notice && <div className="adm-success-banner" role="status">{notice}</div>}

      <div className="adm-reel-form-grid">
        <div className="adm-editor-main">
          <section className="adm-panel">
            <div className="adm-panel-head"><h2>Basic information</h2></div>
            <div className="adm-editor-body">
              <AdminFormField label="Reel title" htmlFor="reel-title">
                <AdminInput id="reel-title" placeholder="e.g. Eternal Solitaire Close-Up" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </AdminFormField>
              <AdminFormField label="Short description" htmlFor="reel-desc">
                <AdminTextarea id="reel-desc" rows={3} placeholder="Shown beside the video inside the shoppable reel modal." value={description} onChange={(e) => setDescription(e.target.value)} />
              </AdminFormField>
              <div className="adm-field-grid">
                <AdminFormField label="Reel category" htmlFor="reel-cat">
                  <AdminSelect id="reel-cat" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                    <option value="">None</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </AdminSelect>
                </AdminFormField>
                <AdminFormField label="Display order" htmlFor="reel-order">
                  <AdminInput id="reel-order" type="number" min="0" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
                </AdminFormField>
              </div>
            </div>
          </section>

          <section className="adm-panel">
            <div className="adm-panel-head"><h2>Video &amp; cover thumbnail</h2></div>
            <div className="adm-editor-body">
              <div className="adm-upload-box">
                <strong>Reel Video (9:16 MP4 H.264, up to 50 MB)</strong>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={(e) => void handleVideoUpload(e.target.files?.[0])}
                />
                {videoProgress !== null && (
                  <div className="adm-progress-track" style={{ width: "100%" }}>
                    <div className="adm-progress-fill" style={{ width: `${videoProgress}%` }} />
                  </div>
                )}
                {durationSeconds !== null && <span className="adm-editor-note">Detected duration: {durationSeconds}s</span>}
                {videoUrl && (
                  <div className="adm-reel-preview-box">
                    <video src={videoUrl} poster={thumbnailUrl || undefined} controls playsInline muted />
                  </div>
                )}
              </div>

              <div className="adm-upload-box">
                <strong>Cover Thumbnail (JPG, PNG, WEBP, up to 10 MB)</strong>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={(e) => void handleThumbUpload(e.target.files?.[0])}
                />
                {thumbProgress !== null && (
                  <div className="adm-progress-track" style={{ width: "100%" }}>
                    <div className="adm-progress-fill" style={{ width: `${thumbProgress}%` }} />
                  </div>
                )}
                {thumbnailUrl && (
                  <div className="adm-reel-preview-box" style={{ width: 130 }}>
                    <Image src={thumbnailUrl} alt="Reel cover preview" fill sizes="130px" unoptimized />
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="adm-panel">
            <div className="adm-panel-head"><h2>Linked products</h2></div>
            <div className="adm-editor-body">
              <div className="adm-stories-picker">
                <AdminInput
                  type="search"
                  placeholder="Search products to link..."
                  value={productQuery}
                  onChange={(e) => setProductQuery(e.target.value)}
                />
                {matchingProducts.length > 0 ? (
                  <div className="adm-picker-results">
                    {matchingProducts.slice(0, 12).map((p) => (
                      <div className="adm-picker-row" key={p.id}>
                        {p.image && <Image src={p.image} alt="" width={34} height={34} unoptimized />}
                        <span>{p.title} · {formatUsd(p.price)}</span>
                        <button type="button" className="adm-secondary-button" onClick={() => setProductIds((prev) => [...prev, p.id])}>
                          Link
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="adm-editor-note">No published products found yet. Create products in Catalog first.</p>
                )}

                {productIds.length > 0 && (
                  <div className="adm-picker-selected">
                    <span className="adm-eyebrow">Linked ({productIds.length})</span>
                    {productIds.map((pid, idx) => {
                      const prod = productById.get(pid);
                      return (
                        <div className="adm-picker-row" key={pid}>
                          {prod?.image && <Image src={prod.image} alt="" width={34} height={34} unoptimized />}
                          <span>{prod?.title ?? pid}</span>
                          <button type="button" className="adm-link-btn" disabled={idx === 0} onClick={() => moveProduct(idx, -1)}>↑</button>
                          <button type="button" className="adm-link-btn" disabled={idx === productIds.length - 1} onClick={() => moveProduct(idx, 1)}>↓</button>
                          <button type="button" className="adm-link-btn is-danger" onClick={() => setProductIds((prev) => prev.filter((id) => id !== pid))}>Remove</button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        <aside className="adm-editor-side">
          <section className="adm-panel">
            <div className="adm-panel-head"><h2>Publishing &amp; display</h2></div>
            <div className="adm-editor-body">
              <AdminFormField label="Status" htmlFor="reel-status">
                <AdminSelect id="reel-status" value={status} onChange={(e) => setStatus(e.target.value as StoryPublishStatus)}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </AdminSelect>
              </AdminFormField>
              <label className="adm-check-label">
                <input type="checkbox" checked={showOnHomepage} onChange={(e) => setShowOnHomepage(e.target.checked)} />
                Show on homepage
              </label>
              <label className="adm-check-label">
                <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
                Featured reel
              </label>
              <AdminFormField label="Start date (optional)" htmlFor="reel-start">
                <AdminInput id="reel-start" type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
              </AdminFormField>
              <AdminFormField label="End date (optional)" htmlFor="reel-end">
                <AdminInput id="reel-end" type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />
              </AdminFormField>
              <div className="adm-row-actions">
                <button type="button" className="adm-secondary-button" disabled={saving} onClick={() => void save("draft")}>
                  Save draft
                </button>
                <button type="button" className="adm-button" disabled={saving} onClick={() => void save("published")}>
                  {saving ? "Saving…" : "Publish"}
                </button>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </form>
  );
}
