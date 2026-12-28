"use client";

import Image from "next/image";
import { useRef, useState, type DragEvent } from "react";
import type { ProductMedia } from "@/lib/admin/services/products";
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
  onChange: (media: ProductMedia[]) => void;
  onAssignColorImage?: (colorValue: string, imageUrl: string) => void;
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

export function MediaManager({
  media,
  metalColorOptions,
  onChange,
  onAssignColorImage,
  canUpload,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [tasks, setTasks] = useState<UploadTask[]>([]);
  const [error, setError] = useState("");
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [libraryItems, setLibraryItems] = useState<LibraryItem[]>([]);
  const [libraryQuery, setLibraryQuery] = useState("");
  const [previewItem, setPreviewItem] = useState<ProductMedia | null>(null);

  function uploadFile(file: File) {
    if (!ALLOWED_TYPES.has(file.type)) {
      setError(`${file.name}: unsupported format. Use JPG, PNG, WEBP, AVIF, MP4, WEBM, or MOV.`);
      return;
    }
    if (file.size > MAX_BYTES) {
      setError(`${file.name}: exceeds the 15 MB size limit.`);
      return;
    }
    const taskId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setTasks((prev) => [...prev, { id: taskId, name: file.name, progress: 0 }]);
    setError("");

    const formData = new FormData();
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/media");
    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return;
      const pct = Math.round((event.loaded / event.total) * 100);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, progress: pct } : t)));
    };
    xhr.onload = () => {
      try {
        const res = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && res.path) {
          const item: ProductMedia = {
            path: res.path,
            storagePath: res.storagePath,
            alt: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
            kind: res.kind === "video" ? "video" : "image",
            mimeType: res.mimeType,
            byteSize: res.byteSize,
            isFeatured: media.length === 0,
          };
          onChange([...media, item]);
          setTasks((prev) => prev.filter((t) => t.id !== taskId));
        } else {
          setTasks((prev) =>
            prev.map((t) => (t.id === taskId ? { ...t, error: res.error || "Upload failed." } : t)),
          );
        }
      } catch {
        setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, error: "Upload failed." } : t)));
      }
    };
    xhr.onerror = () => {
      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, error: "Network error during upload." } : t)));
    };
    xhr.send(formData);
  }

  function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    Array.from(files).forEach(uploadFile);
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
    if (media.some((m) => m.path === item.path)) return;
    onChange([
      ...media,
      {
        path: item.path,
        storagePath: item.storagePath,
        alt: item.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
        kind: item.kind,
        byteSize: item.bytes,
        isFeatured: media.length === 0,
      },
    ]);
  }

  function moveMedia(from: number, to: number) {
    if (from === to || to < 0 || to >= media.length) return;
    const next = [...media];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next.map((m, idx) => ({ ...m, isFeatured: idx === 0 && m.kind === "image" })));
  }

  function updateMedia(index: number, patch: Partial<ProductMedia>) {
    const next = media.map((item, i) => (i === index ? { ...item, ...patch } : item));
    onChange(next);
    if (patch.variantOptionValue && onAssignColorImage && next[index].path) {
      onAssignColorImage(patch.variantOptionValue, next[index].path);
    }
  }

  function removeMedia(index: number) {
    const next = media.filter((_, i) => i !== index);
    onChange(next.map((m, idx) => ({ ...m, isFeatured: idx === 0 && m.kind === "image" })));
  }

  const filteredLibrary = libraryItems.filter((item) => {
    const q = libraryQuery.trim().toLowerCase();
    return !q || item.name.toLowerCase().includes(q) || item.group.toLowerCase().includes(q);
  });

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
          <button
            type="button"
            className="adm-secondary-button"
            onClick={() => inputRef.current?.click()}
          >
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
          {media.map((item, index) => (
            <article
              key={`${item.path}-${index}`}
              className={`adm-media-card${index === 0 ? " is-featured" : ""}`}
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
                  <Image src={item.path} alt={item.alt || "Product media"} fill sizes="180px" unoptimized />
                )}
                {index === 0 && item.kind === "image" && (
                  <span className="adm-media-badge">Featured</span>
                )}
                {item.kind === "video" && <span className="adm-media-badge">Video</span>}
              </div>

              <div className="adm-media-meta">
                <AdminInput
                  aria-label={`Alt text for media ${index + 1}`}
                  placeholder="Alt text (required to publish)"
                  value={item.alt}
                  onChange={(e) => updateMedia(index, { alt: e.target.value })}
                />
                {metalColorOptions.length > 0 && item.kind === "image" && (
                  <AdminSelect
                    aria-label="Assign to metal color"
                    value={item.variantOptionValue ?? ""}
                    onChange={(e) =>
                      updateMedia(index, {
                        variantOptionKey: e.target.value ? "metal_color" : undefined,
                        variantOptionValue: e.target.value || undefined,
                      })
                    }
                  >
                    <option value="">All colors</option>
                    {metalColorOptions.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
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
          ))}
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
                {filteredLibrary.slice(0, 80).map((item) => {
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
