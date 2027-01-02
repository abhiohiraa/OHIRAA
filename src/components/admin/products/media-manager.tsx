"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type DragEvent } from "react";
import type { ProductMedia, ProductVariantDraft } from "@/lib/admin/services/products";
import { combinationKey } from "@/lib/admin/services/product-variants";
import {
  getMetalSwatchStyle,
  isColorOptionKey,
  normalizeToken,
} from "@/lib/product-media-resolver";
import { AdminInput, AdminSelect } from "../admin-ui";

type LibraryItem = {
  path: string;
  storagePath?: string;
  name: string;
  group: string;
  kind: "image" | "video";
  bytes: number;
  source: "supabase" | "local";
};

type UploadTask = {
  id: string;
  name: string;
  progress: number;
  error?: string;
};

type Props = {
  media: ProductMedia[];
  metalColorOptions: string[];
  variants?: ProductVariantDraft[];
  onChange: (media: ProductMedia[]) => void;
  canUpload: boolean;
};

const MAX_BYTES = 15 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

function uploadSingleMediaFile(
  file: File,
  onProgress: (pct: number) => void,
  onSuccess: (item: ProductMedia) => void,
  onError: (msg: string) => void,
) {
  if (!ALLOWED_TYPES.has(file.type)) {
    onError(`${file.name}: unsupported format. Use JPG, PNG, WEBP, AVIF, MP4, WEBM, or MOV.`);
    return;
  }
  if (file.size > MAX_BYTES) {
    onError(`${file.name}: exceeds the 15 MB size limit.`);
    return;
  }

  const formData = new FormData();
  formData.append("file", file);

  const xhr = new XMLHttpRequest();
  xhr.open("POST", "/api/admin/media");
  xhr.upload.onprogress = (event) => {
    if (!event.lengthComputable) return;
    onProgress(Math.round((event.loaded / event.total) * 100));
  };
  xhr.onload = () => {
    try {
      const res = JSON.parse(xhr.responseText);
      if (xhr.status >= 200 && xhr.status < 300 && res.path) {
        onSuccess({
          path: res.path,
          storagePath: res.storagePath,
          alt: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
          kind: res.kind === "video" ? "video" : "image",
          mimeType: res.mimeType,
          byteSize: res.byteSize,
          isFeatured: false,
        });
      } else {
        onError(res.error || "Upload failed.");
      }
    } catch {
      onError("Upload failed.");
    }
  };
  xhr.onerror = () => onError("Network error during upload.");
  xhr.send(formData);
}

function assignmentSelectValue(item: ProductMedia): string {
  if (!item.variantOptionKey || !item.variantOptionValue) return "product";
  if (isColorOptionKey(item.variantOptionKey)) return `color:${item.variantOptionValue}`;
  if (item.variantOptionKey === "variant_key") return `variant:${item.variantOptionValue}`;
  return "product";
}

function parseAssignmentValue(raw: string): Pick<ProductMedia, "variantOptionKey" | "variantOptionValue"> {
  if (raw.startsWith("color:")) {
    return { variantOptionKey: "metal_color", variantOptionValue: raw.slice(6) };
  }
  if (raw.startsWith("variant:")) {
    return { variantOptionKey: "variant_key", variantOptionValue: raw.slice(8) };
  }
  return { variantOptionKey: undefined, variantOptionValue: undefined };
}

function assignmentBadgeLabel(item: ProductMedia, variants: ProductVariantDraft[] = []): string | null {
  if (!item.variantOptionKey || !item.variantOptionValue) return null;
  if (isColorOptionKey(item.variantOptionKey)) return item.variantOptionValue;
  if (item.variantOptionKey === "variant_key") {
    const match = variants.find((v) => combinationKey(v.options) === item.variantOptionValue);
    return match ? Object.values(match.options).join(" / ") : "Specific variant";
  }
  return item.variantOptionValue;
}

export function MediaManager({
  media,
  metalColorOptions,
  variants = [],
  onChange,
  canUpload,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const mediaRef = useRef(media);
  useEffect(() => {
    mediaRef.current = media;
  }, [media]);

  const [dragOver, setDragOver] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [tasks, setTasks] = useState<UploadTask[]>([]);
  const [error, setError] = useState("");
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [libraryItems, setLibraryItems] = useState<LibraryItem[]>([]);
  const [libraryQuery, setLibraryQuery] = useState("");
  const [previewItem, setPreviewItem] = useState<ProductMedia | null>(null);

  function commitMedia(next: ProductMedia[]) {
    mediaRef.current = next;
    onChange(next);
  }

  function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    Array.from(files).forEach((file) => {
      const taskId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setTasks((prev) => [...prev, { id: taskId, name: file.name, progress: 0 }]);
      uploadSingleMediaFile(
        file,
        (pct) => setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, progress: pct } : t))),
        (item) => {
          const current = mediaRef.current;
          commitMedia([...current, { ...item, isFeatured: current.length === 0 && item.kind === "image" }]);
          setTasks((prev) => prev.filter((t) => t.id !== taskId));
        },
        (msg) => {
          setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, error: msg } : t)));
        },
      );
    });
  }

  function handleDropZone(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragOver(false);
    handleFiles(event.dataTransfer.files);
  }

  async function openLibrary() {
    setLibraryOpen(true);
    setLibraryLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/media");
      const data = await res.json();
      setLibraryItems([...(data.uploaded ?? []), ...(data.library ?? [])]);
    } catch {
      setError("Could not load media library.");
    } finally {
      setLibraryLoading(false);
    }
  }

  function addFromLibrary(item: LibraryItem) {
    const current = mediaRef.current;
    if (current.some((m) => m.path === item.path && !m.variantOptionKey)) return;
    commitMedia([
      ...current,
      {
        path: item.path,
        storagePath: item.storagePath,
        alt: item.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
        kind: item.kind,
        byteSize: item.bytes,
        isFeatured: current.length === 0 && item.kind === "image",
      },
    ]);
  }

  function moveMedia(from: number, to: number) {
    if (from === to || to < 0 || to >= media.length) return;
    const next = [...media];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    commitMedia(next.map((m, idx) => ({ ...m, isFeatured: idx === 0 && m.kind === "image" })));
  }

  function updateMedia(index: number, patch: Partial<ProductMedia>) {
    commitMedia(media.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function removeMedia(index: number) {
    if (!window.confirm("Remove this media item from the product?")) return;
    const next = media.filter((_, i) => i !== index);
    commitMedia(next.map((m, idx) => ({ ...m, isFeatured: idx === 0 && m.kind === "image" })));
  }

  const filteredLibrary = libraryItems.filter((item) => {
    const q = libraryQuery.trim().toLowerCase();
    return !q || item.name.toLowerCase().includes(q) || item.group.toLowerCase().includes(q);
  });

  const activeVariants = variants.filter((v) => v.enabled !== false);

  return (
    <div className="adm-media-manager">
      <div
        className={`adm-dropzone${dragOver ? " is-over" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDropZone}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime"
          multiple
          hidden
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <p className="adm-dropzone-title">Drag &amp; drop product images or videos here</p>
        <p className="adm-dropzone-hint">
          JPG, PNG, WEBP, AVIF, MP4, WEBM, or MOV · up to 15 MB each
          {!canUpload && " · Sign in with an initialized Supabase Storage bucket to upload new files"}
        </p>
        <div className="adm-dropzone-actions">
          <button type="button" className="adm-secondary-button" onClick={() => inputRef.current?.click()}>
            Upload files
          </button>
          <button type="button" className="adm-secondary-button" onClick={openLibrary}>
            Select from media library
          </button>
        </div>
      </div>

      {error && <p role="alert" className="adm-inline-error">{error}</p>}

      {tasks.length > 0 && (
        <div className="adm-upload-tasks">
          {tasks.map((task) => (
            <div key={task.id} className="adm-upload-task">
              <span>{task.name}</span>
              {task.error ? (
                <span className="adm-inline-error">{task.error}</span>
              ) : (
                <div className="adm-progress-track">
                  <div className="adm-progress-fill" style={{ width: `${task.progress}%` }} />
                </div>
              )}
              {task.error && (
                <button
                  type="button"
                  className="adm-link-btn"
                  onClick={() => setTasks((prev) => prev.filter((t) => t.id !== task.id))}
                >
                  Dismiss
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {media.length > 0 && (
        <div className="adm-media-grid">
          {media.map((item, index) => {
            const badge = assignmentBadgeLabel(item, activeVariants);
            return (
              <article
                key={`${item.path}-${item.variantOptionValue ?? "all"}-${index}`}
                className={`adm-media-card${item.isFeatured || (index === 0 && item.kind === "image") ? " is-featured" : ""}`}
                draggable
                onDragStart={() => setDragIndex(index)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIndex !== null && dragIndex !== index) moveMedia(dragIndex, index);
                  setDragIndex(null);
                }}
                onDragEnd={() => setDragIndex(null)}
              >
                <div className="adm-media-thumb" onClick={() => setPreviewItem(item)}>
                  {item.kind === "video" ? (
                    <video src={item.path} muted playsInline />
                  ) : (
                    <Image src={item.path} alt={item.alt || "Product media"} fill sizes="190px" unoptimized />
                  )}
                  {index === 0 && item.kind === "image" && (
                    <span className="adm-media-badge">Featured</span>
                  )}
                  {item.kind === "video" && <span className="adm-media-badge">Video</span>}
                  {badge && <span className="adm-media-badge adm-media-badge-color">{badge}</span>}
                </div>

                <div className="adm-media-meta">
                  <AdminInput
                    aria-label={`Alt text for media ${index + 1}`}
                    placeholder="Alt text (required to publish)"
                    value={item.alt}
                    onChange={(e) => updateMedia(index, { alt: e.target.value })}
                  />
                  {item.kind === "image" && (
                    <AdminSelect
                      aria-label={`Assign media ${index + 1} to`}
                      value={assignmentSelectValue(item)}
                      onChange={(e) => updateMedia(index, parseAssignmentValue(e.target.value))}
                    >
                      <option value="product">Entire product</option>
                      {metalColorOptions.map((c) => (
                        <option key={c} value={`color:${c}`}>{c}</option>
                      ))}
                      {activeVariants.length > 0 && (
                        <optgroup label="Specific variant">
                          {activeVariants.slice(0, 60).map((v) => (
                            <option key={combinationKey(v.options)} value={`variant:${combinationKey(v.options)}`}>
                              {Object.values(v.options).join(" / ")} ({v.sku || "No SKU"})
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </AdminSelect>
                  )}
                  <div className="adm-media-actions">
                    {index > 0 && item.kind === "image" && (
                      <button type="button" onClick={() => moveMedia(index, 0)}>Set featured</button>
                    )}
                    <button type="button" onClick={() => setPreviewItem(item)}>Preview</button>
                    <button type="button" className="is-danger" onClick={() => removeMedia(index)}>Delete</button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {libraryOpen && (
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Media library">
          <div className="adm-modal-card">
            <div className="adm-modal-head">
              <h3>Select from media library</h3>
              <button type="button" className="adm-secondary-button" onClick={() => setLibraryOpen(false)}>Close</button>
            </div>
            <div className="adm-modal-search">
              <AdminInput
                type="search"
                placeholder="Search filenames or folders (e.g. rings, bloom, eternal)..."
                value={libraryQuery}
                onChange={(e) => setLibraryQuery(e.target.value)}
              />
            </div>
            {libraryLoading ? (
              <p className="adm-editor-note">Loading media library…</p>
            ) : (
              <div className="adm-library-grid">
                {filteredLibrary.slice(0, 100).map((item) => {
                  const selected = media.some((m) => m.path === item.path);
                  return (
                    <button
                      type="button"
                      key={item.path}
                      className={`adm-library-item${selected ? " is-selected" : ""}`}
                      onClick={() => addFromLibrary(item)}
                    >
                      <span className="adm-library-thumb">
                        {item.kind === "video" ? (
                          <span className="adm-library-video">VIDEO</span>
                        ) : (
                          <Image src={item.path} alt={item.name} fill sizes="120px" unoptimized />
                        )}
                      </span>
                      <span className="adm-library-name">{item.name}</span>
                      <span className="adm-library-tag">{selected ? "Added" : item.group}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {previewItem && (
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Media preview" onClick={() => setPreviewItem(null)}>
          <div className="adm-modal-card adm-modal-preview" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <h3>{previewItem.alt || "Media preview"}</h3>
              <button type="button" className="adm-secondary-button" onClick={() => setPreviewItem(null)}>Close</button>
            </div>
            {previewItem.kind === "video" ? (
              <video src={previewItem.path} controls className="adm-preview-media" />
            ) : (
              <div className="adm-preview-img-wrap">
                <Image src={previewItem.path} alt={previewItem.alt || "Preview"} fill sizes="640px" unoptimized />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Dedicated Metal Colour Media Galleries (Shopify-inspired multi-image galleries per colour).
 * All variants sharing a metal colour inherit that colour's gallery automatically.
 */
export function ColorMediaManager({
  media,
  colors,
  variants,
  productTitle,
  onChange,
  canUpload,
}: {
  media: ProductMedia[];
  colors: string[];
  variants: ProductVariantDraft[];
  productTitle: string;
  onChange: (media: ProductMedia[]) => void;
  canUpload: boolean;
}) {
  const mediaRef = useRef(media);
  useEffect(() => {
    mediaRef.current = media;
  }, [media]);

  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [dragOverColor, setDragOverColor] = useState<string | null>(null);
  const [dragItem, setDragItem] = useState<{ color: string; index: number } | null>(null);
  const [tasks, setTasks] = useState<(UploadTask & { color: string })[]>([]);
  const [libraryColor, setLibraryColor] = useState<string | null>(null);
  const [libraryItems, setLibraryItems] = useState<LibraryItem[]>([]);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [libraryQuery, setLibraryQuery] = useState("");
  const [error, setError] = useState("");

  function commitMedia(next: ProductMedia[]) {
    mediaRef.current = next;
    onChange(next);
  }

  function itemsForColor(color: string) {
    const norm = normalizeToken(color);
    return media
      .map((item, globalIndex) => ({ item, globalIndex }))
      .filter(
        ({ item }) =>
          item.kind === "image" &&
          Boolean(item.variantOptionKey) &&
          isColorOptionKey(item.variantOptionKey ?? "") &&
          normalizeToken(item.variantOptionValue) === norm,
      );
  }

  function variantCountForColor(color: string): number {
    const norm = normalizeToken(color);
    return variants.filter(
      (v) =>
        v.enabled !== false &&
        Object.entries(v.options).some(([k, val]) => isColorOptionKey(k) && normalizeToken(val) === norm),
    ).length;
  }

  function uploadForColor(color: string, files: FileList | null) {
    if (!files?.length) return;
    setError("");
    Array.from(files).forEach((file) => {
      const taskId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setTasks((prev) => [...prev, { id: taskId, color, name: file.name, progress: 0 }]);
      uploadSingleMediaFile(
        file,
        (pct) => setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, progress: pct } : t))),
        (item) => {
          const current = mediaRef.current;
          const alreadyHasColorImg = current.some(
            (m) =>
              m.kind === "image" &&
              isColorOptionKey(m.variantOptionKey ?? "") &&
              normalizeToken(m.variantOptionValue) === normalizeToken(color),
          );
          commitMedia([
            ...current,
            {
              ...item,
              alt: item.alt || `${productTitle || "Product"} - ${color}`,
              variantOptionKey: "metal_color",
              variantOptionValue: color,
              isFeatured: !alreadyHasColorImg,
            },
          ]);
          setTasks((prev) => prev.filter((t) => t.id !== taskId));
        },
        (msg) => setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, error: msg } : t))),
      );
    });
  }

  function assignExistingImage(color: string, item: ProductMedia) {
    const current = mediaRef.current;
    const norm = normalizeToken(color);
    if (
      current.some(
        (m) =>
          m.path === item.path &&
          isColorOptionKey(m.variantOptionKey ?? "") &&
          normalizeToken(m.variantOptionValue) === norm,
      )
    ) {
      return;
    }
    // If unassigned item, move it into this colour gallery so we avoid duplicates.
    const unassignedIdx = current.findIndex(
      (m) => m.path === item.path && !m.variantOptionKey && !m.variantOptionValue,
    );
    const hasColorImg = current.some(
      (m) =>
        m.kind === "image" &&
        isColorOptionKey(m.variantOptionKey ?? "") &&
        normalizeToken(m.variantOptionValue) === norm,
    );
    if (unassignedIdx >= 0) {
      commitMedia(
        current.map((m, idx) =>
          idx === unassignedIdx
            ? {
                ...m,
                variantOptionKey: "metal_color",
                variantOptionValue: color,
                isFeatured: !hasColorImg,
              }
            : m,
        ),
      );
    } else {
      commitMedia([
        ...current,
        {
          path: item.path,
          storagePath: item.storagePath,
          alt: item.alt || `${productTitle || "Product"} - ${color}`,
          kind: "image",
          mimeType: item.mimeType,
          byteSize: item.byteSize,
          variantOptionKey: "metal_color",
          variantOptionValue: color,
          isFeatured: !hasColorImg,
        },
      ]);
    }
  }

  function reorderColorItem(color: string, fromLocalIdx: number, toLocalIdx: number) {
    if (fromLocalIdx === toLocalIdx) return;
    const entries = itemsForColor(color);
    if (fromLocalIdx < 0 || toLocalIdx < 0 || fromLocalIdx >= entries.length || toLocalIdx >= entries.length) return;
    const reorderedItems = entries.map((e) => e.item);
    const [moved] = reorderedItems.splice(fromLocalIdx, 1);
    reorderedItems.splice(toLocalIdx, 0, moved);

    const next = [...media];
    entries.forEach((entry, idx) => {
      next[entry.globalIndex] = { ...reorderedItems[idx], isFeatured: idx === 0 };
    });
    commitMedia(next);
  }

  function removeColorItem(color: string, globalIndex: number) {
    const next = media.filter((_, i) => i !== globalIndex);
    const norm = normalizeToken(color);
    let firstSeen = false;
    commitMedia(
      next.map((m) => {
        if (
          m.kind === "image" &&
          isColorOptionKey(m.variantOptionKey ?? "") &&
          normalizeToken(m.variantOptionValue) === norm
        ) {
          const isFeat = !firstSeen;
          firstSeen = true;
          return { ...m, isFeatured: isFeat };
        }
        return m;
      }),
    );
  }

  async function openLibraryForColor(color: string) {
    setLibraryColor(color);
    setLibraryLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/media");
      const data = await res.json();
      setLibraryItems(
        [...(data.uploaded ?? []), ...(data.library ?? [])].filter((item: LibraryItem) => item.kind === "image"),
      );
    } catch {
      setError("Could not load media library.");
    } finally {
      setLibraryLoading(false);
    }
  }

  function addLibraryItemToColor(item: LibraryItem) {
    if (!libraryColor) return;
    assignExistingImage(libraryColor, {
      path: item.path,
      storagePath: item.storagePath,
      alt: item.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
      kind: "image",
      byteSize: item.bytes,
    });
  }

  if (colors.length === 0) {
    return (
      <p className="adm-editor-note">
        Add a <strong>Metal Colour</strong> option in Product Options below to automatically create dedicated
        multi-image galleries for each metal colour (e.g. Yellow Gold, White Gold, Rose Gold).
      </p>
    );
  }

  const unassignedImages = media.filter((m) => m.kind === "image" && !m.variantOptionKey && !m.variantOptionValue);
  const filteredLibrary = libraryItems.filter((item) => {
    const q = libraryQuery.trim().toLowerCase();
    return !q || item.name.toLowerCase().includes(q) || item.group.toLowerCase().includes(q);
  });

  return (
    <div className="adm-color-galleries">
      <p className="adm-editor-note">
        Upload or reuse multiple images (front, side, top, lifestyle) once per colour. All variants with that metal
        colour automatically inherit its gallery. Priority: <strong>Variant override → Metal colour gallery → Product default</strong>.
      </p>

      {error && <p role="alert" className="adm-inline-error">{error}</p>}

      {colors.map((color) => {
        const swatch = getMetalSwatchStyle(color);
        const gallery = itemsForColor(color);
        const varCount = variantCountForColor(color);
        const colorTasks = tasks.filter((t) => t.color === color);
        const isMissing = gallery.length === 0;

        return (
          <section
            key={color}
            className={`adm-color-gallery-card${isMissing ? " is-missing" : ""}`}
            aria-label={`${color} media gallery`}
          >
            <div className="adm-color-gallery-head">
              <div className="adm-color-gallery-title">
                <span className="adm-swatch-dot is-lg" style={{ background: swatch.background, borderColor: swatch.borderColor }} />
                <div>
                  <strong>{color} Media</strong>
                  <small>
                    {gallery.length} image{gallery.length === 1 ? "" : "s"} ·{" "}
                    {varCount > 0 ? `Inherited by ${varCount} variant${varCount === 1 ? "" : "s"}` : "Generate variants to link"}
                  </small>
                </div>
              </div>
              <div className="adm-row-actions">
                {isMissing && <span className="adm-summary-pill is-warn">No colour images assigned</span>}
                <input
                  ref={(el) => {
                    fileInputRefs.current[color] = el;
                  }}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  multiple
                  hidden
                  onChange={(e) => {
                    uploadForColor(color, e.target.files);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  className="adm-secondary-button"
                  onClick={() => fileInputRefs.current[color]?.click()}
                >
                  Upload images
                </button>
                <button type="button" className="adm-secondary-button" onClick={() => openLibraryForColor(color)}>
                  Select existing
                </button>
              </div>
            </div>

            {colorTasks.length > 0 && (
              <div className="adm-upload-tasks">
                {colorTasks.map((task) => (
                  <div key={task.id} className="adm-upload-task">
                    <span>{task.name}</span>
                    {task.error ? (
                      <span className="adm-inline-error">{task.error}</span>
                    ) : (
                      <div className="adm-progress-track">
                        <div className="adm-progress-fill" style={{ width: `${task.progress}%` }} />
                      </div>
                    )}
                    {task.error && (
                      <button
                        type="button"
                        className="adm-link-btn"
                        onClick={() => setTasks((prev) => prev.filter((t) => t.id !== task.id))}
                      >
                        Dismiss
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div
              className={`adm-color-gallery-drop${dragOverColor === color ? " is-over" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverColor(color);
              }}
              onDragLeave={() => setDragOverColor(null)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverColor(null);
                if (e.dataTransfer.files?.length) uploadForColor(color, e.dataTransfer.files);
              }}
            >
              {gallery.length === 0 ? (
                <span>
                  Drop {color} photos here (front, side, top, back, lifestyle)
                  {!canUpload ? " — sign in to upload new files." : "."}
                </span>
              ) : (
                <div className="adm-color-gallery-strip">
                  {gallery.map(({ item, globalIndex }, localIdx) => (
                    <article
                      key={`${item.path}-${globalIndex}`}
                      className={`adm-color-gallery-item${localIdx === 0 ? " is-featured" : ""}`}
                      draggable
                      onDragStart={() => setDragItem({ color, index: localIdx })}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.stopPropagation();
                        if (dragItem && dragItem.color === color && dragItem.index !== localIdx) {
                          reorderColorItem(color, dragItem.index, localIdx);
                        }
                        setDragItem(null);
                      }}
                      onDragEnd={() => setDragItem(null)}
                    >
                      <div className="adm-media-thumb">
                        <Image src={item.path} alt={item.alt || `${color} view ${localIdx + 1}`} fill sizes="140px" unoptimized />
                        {localIdx === 0 && <span className="adm-media-badge">Featured</span>}
                      </div>
                      <div className="adm-media-actions">
                        {localIdx > 0 && (
                          <button type="button" onClick={() => reorderColorItem(color, localIdx, 0)}>
                            Feature
                          </button>
                        )}
                        <button type="button" className="is-danger" onClick={() => removeColorItem(color, globalIndex)}>
                          Remove
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {unassignedImages.length > 0 && (
              <div className="adm-assign-existing-bar">
                <span className="adm-field-hint" style={{ width: "100%", margin: 0 }}>
                  Move an unassigned product image into {color}:
                </span>
                {unassignedImages.slice(0, 8).map((img, i) => (
                  <button
                    key={`${img.path}-${i}`}
                    type="button"
                    className="adm-reuse-chip"
                    onClick={() => assignExistingImage(color, img)}
                  >
                    <Image src={img.path} alt="" width={24} height={24} unoptimized />
                    <span>{img.alt || `Image ${i + 1}`}</span>
                  </button>
                ))}
              </div>
            )}
          </section>
        );
      })}

      {libraryColor && (
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-label={`Select images for ${libraryColor}`}>
          <div className="adm-modal-card">
            <div className="adm-modal-head">
              <div>
                <span className="adm-eyebrow">Assign to colour gallery</span>
                <h3>{libraryColor} Media</h3>
              </div>
              <button type="button" className="adm-secondary-button" onClick={() => setLibraryColor(null)}>
                Done
              </button>
            </div>
            <AdminInput
              type="search"
              placeholder="Search uploaded or library images..."
              value={libraryQuery}
              onChange={(e) => setLibraryQuery(e.target.value)}
            />
            {libraryLoading ? (
              <p className="adm-editor-note">Loading media library…</p>
            ) : (
              <div className="adm-library-grid">
                {filteredLibrary.slice(0, 100).map((item) => {
                  const selected = itemsForColor(libraryColor).some((e) => e.item.path === item.path);
                  return (
                    <button
                      type="button"
                      key={item.path}
                      className={`adm-library-item${selected ? " is-selected" : ""}`}
                      onClick={() => addLibraryItemToColor(item)}
                    >
                      <span className="adm-library-thumb">
                        <Image src={item.path} alt={item.name} fill sizes="120px" unoptimized />
                      </span>
                      <span className="adm-library-name">{item.name}</span>
                      <span className="adm-library-tag">{selected ? "In gallery" : item.group}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
