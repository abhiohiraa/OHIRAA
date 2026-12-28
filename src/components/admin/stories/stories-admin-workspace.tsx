"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { uploadStoryMediaFile } from "@/lib/stories/upload-client";
import type {
  HomepageStorySettings,
  ShoppableReel,
  StoriesAdminSnapshot,
  StoryBgTheme,
  StoryCategory,
  StoryItem,
  StoryMediaType,
  StoryPublishStatus,
} from "@/lib/stories/types";
import { ReelEditorForm } from "./reel-editor-form";
import {
  AdminDataTable,
  AdminEmptyState,
  AdminFormField,
  AdminInput,
  AdminLinkButton,
  AdminPageHeader,
  AdminSelect,
  AdminStatusBadge,
  AdminTextarea,
} from "../admin-ui";

type Tab = "stories" | "categories" | "reels" | "settings";

export function StoriesAdminWorkspace({ snapshot }: { snapshot: StoriesAdminSnapshot }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("stories");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Category modal state
  const [catModal, setCatModal] = useState<Partial<StoryCategory> | null>(null);
  const [catUploading, setCatUploading] = useState<number | null>(null);

  // Story modal state
  const [storyModal, setStoryModal] = useState<Partial<StoryItem> | null>(null);
  const [storyUploading, setStoryUploading] = useState<number | null>(null);

  // Reel modal edit state
  const [editingReel, setEditingReel] = useState<ShoppableReel | null>(null);

  // Settings state
  const [settings, setSettings] = useState<HomepageStorySettings>(snapshot.settings);
  const [savingSettings, setSavingSettings] = useState(false);

  const canWrite =
    snapshot.backendStatus.configured &&
    snapshot.backendStatus.schemaReady &&
    snapshot.backendStatus.isAdmin;

  function clearFeedback() {
    setMessage("");
    setError("");
  }

  async function saveCategory() {
    if (!catModal?.name?.trim()) {
      setError("Category name is required.");
      return;
    }
    clearFeedback();
    const res = await fetch("/api/admin/stories/categories", {
      method: catModal.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(catModal),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error || "Could not save category.");
    else {
      setCatModal(null);
      setMessage("Story category saved.");
      router.refresh();
    }
  }

  async function deleteCategory(id: string, name: string) {
    if (!window.confirm(`Delete category "${name}" and all stories inside it?`)) return;
    clearFeedback();
    const res = await fetch(`/api/admin/stories/categories?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) setError(data.error || "Could not delete category.");
    else {
      setMessage("Category deleted.");
      router.refresh();
    }
  }

  async function reorderCategory(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= snapshot.categories.length) return;
    const order = snapshot.categories.map((c) => c.id);
    const [item] = order.splice(index, 1);
    order.splice(target, 0, item);
    await fetch("/api/admin/stories/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order }),
    });
    router.refresh();
  }

  async function saveStory() {
    if (!storyModal?.title?.trim() || !storyModal.categoryId || !storyModal.mediaUrl?.trim()) {
      setError("Story title, category, and uploaded media are required.");
      return;
    }
    clearFeedback();
    const res = await fetch("/api/admin/stories/items", {
      method: storyModal.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(storyModal),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error || "Could not save story.");
    else {
      setStoryModal(null);
      setMessage("Story saved.");
      router.refresh();
    }
  }

  async function bulkUpdate(endpoint: string, status: StoryPublishStatus) {
    if (!selectedIds.length) return;
    clearFeedback();
    const res = await fetch(endpoint, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds, status }),
    });
    if (!res.ok) setError("Bulk action failed.");
    else {
      setSelectedIds([]);
      setMessage(`Updated ${selectedIds.length} item(s).`);
      router.refresh();
    }
  }

  async function bulkDelete(endpoint: string) {
    if (!selectedIds.length || !window.confirm(`Delete ${selectedIds.length} selected item(s)?`)) return;
    clearFeedback();
    const res = await fetch(endpoint, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds }),
    });
    if (!res.ok) setError("Bulk delete failed.");
    else {
      setSelectedIds([]);
      setMessage("Selected items deleted.");
      router.refresh();
    }
  }

  async function saveSettings() {
    setSavingSettings(true);
    clearFeedback();
    try {
      const res = await fetch("/api/admin/stories/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Unable to save settings.");
      else {
        setMessage("Homepage Stories & Reels settings saved.");
        router.refresh();
      }
    } finally {
      setSavingSettings(false);
    }
  }

  const filteredStories = snapshot.stories.filter(
    (s) =>
      (!query.trim() || s.title.toLowerCase().includes(query.trim().toLowerCase())) &&
      (statusFilter === "all" || s.status === statusFilter),
  );

  const filteredReels = snapshot.reels.filter(
    (r) =>
      (!query.trim() || r.title.toLowerCase().includes(query.trim().toLowerCase())) &&
      (statusFilter === "all" || r.status === statusFilter),
  );

  return (
    <>
      <AdminPageHeader
        title="Stories & Reels"
        description="Manage Instagram-style circular stories and Watch & Buy shoppable reels on the homepage."
        icon="play"
        action={
          <div className="adm-row-actions">
            <button
              type="button"
              className="adm-secondary-button"
              disabled={!canWrite}
              onClick={() => setCatModal({ name: "", slug: "", status: "draft", sortOrder: snapshot.categories.length })}
            >
              + New category
            </button>
            <button
              type="button"
              className="adm-secondary-button"
              disabled={!canWrite || snapshot.categories.length === 0}
              onClick={() =>
                setStoryModal({
                  title: "",
                  categoryId: snapshot.categories[0]?.id ?? "",
                  mediaType: "video",
                  mediaUrl: "",
                  thumbnailUrl: "",
                  status: "draft",
                  productIds: [],
                  sortOrder: snapshot.stories.length,
                })
              }
            >
              + Add story
            </button>
            <AdminLinkButton href="/admin/stories/reels/new">+ Add reel</AdminLinkButton>
          </div>
        }
      />

      {!canWrite && (
        <div className="adm-product-notice" role="status">
          <strong>{!snapshot.backendStatus.schemaReady ? "Migration required" : "Staff sign-in required"}</strong>
          <span>
            {" "}{snapshot.backendStatus.message}{" "}
            {snapshot.backendStatus.schemaReady && !snapshot.backendStatus.authenticated && (
              <Link href="/admin/login" className="adm-text-link">Sign in →</Link>
            )}
          </span>
        </div>
      )}

      {error && <div className="adm-error-banner" role="alert">{error}</div>}
      {message && <div className="adm-success-banner" role="status">{message}</div>}

      <div className="adm-stories-tabs" role="tablist">
        {(
          [
            ["stories", `All Stories (${snapshot.stories.length})`],
            ["categories", `Story Categories (${snapshot.categories.length})`],
            ["reels", `Watch & Buy Reels (${snapshot.reels.length})`],
            ["settings", "Section Settings"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            className={`adm-stories-tab${tab === key ? " is-active" : ""}`}
            onClick={() => {
              setTab(key);
              setSelectedIds([]);
              clearFeedback();
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab 1: All Stories */}
      {tab === "stories" && (
        <section className="adm-panel">
          <div className="adm-product-toolbar">
            <label className="adm-product-search">
              <AdminInput placeholder="Search stories..." value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>
            <AdminSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </AdminSelect>
          </div>
          {selectedIds.length > 0 && (
            <div className="adm-bulk-bar" style={{ margin: "10px 16px" }}>
              <strong>{selectedIds.length} selected</strong>
              <button type="button" className="adm-secondary-button" onClick={() => void bulkUpdate("/api/admin/stories/items", "published")}>Publish</button>
              <button type="button" className="adm-secondary-button" onClick={() => void bulkUpdate("/api/admin/stories/items", "draft")}>Unpublish</button>
              <button type="button" className="adm-secondary-button is-danger" onClick={() => void bulkDelete("/api/admin/stories/items")}>Delete</button>
            </div>
          )}
          {filteredStories.length ? (
            <AdminDataTable headings={["", "Story", "Category", "Type", "Products", "Status", "Order", "Actions"]}>
              {filteredStories.map((story) => (
                <tr key={story.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(story.id)}
                      onChange={(e) =>
                        setSelectedIds((prev) =>
                          e.target.checked ? [...prev, story.id] : prev.filter((id) => id !== story.id),
                        )
                      }
                    />
                  </td>
                  <td>
                    <div className="adm-product-cell">
                      <span className="adm-reel-mini">
                        {story.thumbnailUrl && <Image src={story.thumbnailUrl} alt="" fill sizes="40px" unoptimized />}
                      </span>
                      <strong>{story.title}</strong>
                    </div>
                  </td>
                  <td>{story.categoryName || "—"}</td>
                  <td>{story.mediaType}</td>
                  <td>{story.productIds.length}</td>
                  <td><AdminStatusBadge>{story.status}</AdminStatusBadge></td>
                  <td>{story.sortOrder}</td>
                  <td>
                    <button type="button" className="adm-link-btn" onClick={() => setStoryModal(story)}>Edit</button>
                  </td>
                </tr>
              ))}
            </AdminDataTable>
          ) : (
            <AdminEmptyState title="No stories yet" description="Create a story category first, then upload vertical image or video stories." icon="play" />
          )}
        </section>
      )}

      {/* Tab 2: Story Categories */}
      {tab === "categories" && (
        <section className="adm-panel">
          {snapshot.categories.length ? (
            <AdminDataTable headings={["Cover", "Category", "Stories", "Status", "Order", "Actions"]}>
              {snapshot.categories.map((cat, idx) => (
                <tr key={cat.id}>
                  <td>
                    <span className="adm-stories-circle" style={{ display: "inline-block" }}>
                      {cat.coverImageUrl && <Image src={cat.coverImageUrl} alt="" fill sizes="44px" unoptimized />}
                    </span>
                  </td>
                  <td><strong>{cat.name}</strong><small className="adm-cell-sub">/{cat.slug}</small></td>
                  <td>{cat.storyCount ?? 0}</td>
                  <td><AdminStatusBadge>{cat.status}</AdminStatusBadge></td>
                  <td>
                    <button type="button" className="adm-link-btn" disabled={idx === 0} onClick={() => void reorderCategory(idx, -1)}>↑</button>
                    <button type="button" className="adm-link-btn" disabled={idx === snapshot.categories.length - 1} onClick={() => void reorderCategory(idx, 1)}>↓</button>
                  </td>
                  <td>
                    <div className="adm-row-actions">
                      <button type="button" className="adm-link-btn" onClick={() => setCatModal(cat)}>Edit</button>
                      <button type="button" className="adm-link-btn is-danger" onClick={() => void deleteCategory(cat.id, cat.name)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </AdminDataTable>
          ) : (
            <AdminEmptyState title="No story categories" description="Add categories like New Arrivals, Rings, Bridal, or Reviews to show circular stories on the homepage." icon="folder" />
          )}
        </section>
      )}

      {/* Tab 3: Watch & Buy Reels */}
      {tab === "reels" && (
        <section className="adm-panel">
          <div className="adm-product-toolbar">
            <label className="adm-product-search">
              <AdminInput placeholder="Search reels..." value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>
            <AdminSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </AdminSelect>
          </div>
          {selectedIds.length > 0 && (
            <div className="adm-bulk-bar" style={{ margin: "10px 16px" }}>
              <strong>{selectedIds.length} selected</strong>
              <button type="button" className="adm-secondary-button" onClick={() => void bulkUpdate("/api/admin/stories/reels", "published")}>Publish</button>
              <button type="button" className="adm-secondary-button" onClick={() => void bulkUpdate("/api/admin/stories/reels", "draft")}>Unpublish</button>
              <button type="button" className="adm-secondary-button is-danger" onClick={() => void bulkDelete("/api/admin/stories/reels")}>Delete</button>
            </div>
          )}
          {filteredReels.length ? (
            <AdminDataTable headings={["", "Reel", "Category", "Products", "Homepage", "Status", "Order", "Actions"]}>
              {filteredReels.map((reel) => (
                <tr key={reel.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(reel.id)}
                      onChange={(e) =>
                        setSelectedIds((prev) =>
                          e.target.checked ? [...prev, reel.id] : prev.filter((id) => id !== reel.id),
                        )
                      }
                    />
                  </td>
                  <td>
                    <div className="adm-product-cell">
                      <span className="adm-reel-mini">
                        {reel.thumbnailUrl && <Image src={reel.thumbnailUrl} alt="" fill sizes="40px" unoptimized />}
                      </span>
                      <div>
                        <strong>{reel.title}</strong>
                        {reel.featured && <small className="adm-cell-sub">Featured</small>}
                      </div>
                    </div>
                  </td>
                  <td>{reel.categoryName || "—"}</td>
                  <td>{reel.productIds.length}</td>
                  <td>{reel.showOnHomepage ? "Visible" : "Hidden"}</td>
                  <td><AdminStatusBadge>{reel.status}</AdminStatusBadge></td>
                  <td>{reel.sortOrder}</td>
                  <td>
                    <button type="button" className="adm-link-btn" onClick={() => setEditingReel(reel)}>Edit</button>
                  </td>
                </tr>
              ))}
            </AdminDataTable>
          ) : (
            <AdminEmptyState title="No Watch & Buy reels yet" description="Upload your first vertical shoppable jewellery reel to display it on the homepage." icon="play">
              <AdminLinkButton href="/admin/stories/reels/new">Add first reel</AdminLinkButton>
            </AdminEmptyState>
          )}
        </section>
      )}

      {/* Tab 4: Section Settings */}
      {tab === "settings" && (
        <section className="adm-panel">
          <div className="adm-panel-head"><h2>Homepage section settings</h2></div>
          <div className="adm-editor-body">
            <label className="adm-check-label">
              <input type="checkbox" checked={settings.enabled} onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })} />
              Enable Stories &amp; Watch &amp; Buy section on homepage
            </label>
            <div className="adm-field-grid">
              <AdminFormField label="Stories heading" htmlFor="set-stories-h">
                <AdminInput id="set-stories-h" value={settings.storiesHeading} onChange={(e) => setSettings({ ...settings, storiesHeading: e.target.value })} />
              </AdminFormField>
              <AdminFormField label="Watch & Buy heading" htmlFor="set-reels-h">
                <AdminInput id="set-reels-h" value={settings.reelsHeading} onChange={(e) => setSettings({ ...settings, reelsHeading: e.target.value })} />
              </AdminFormField>
            </div>
            <AdminFormField label="Optional subtitle" htmlFor="set-sub">
              <AdminInput id="set-sub" value={settings.subtitle} onChange={(e) => setSettings({ ...settings, subtitle: e.target.value })} />
            </AdminFormField>
            <div className="adm-field-grid">
              <AdminFormField label="Max visible reels" htmlFor="set-max">
                <AdminInput id="set-max" type="number" min="1" max="24" value={settings.maxVisibleReels} onChange={(e) => setSettings({ ...settings, maxVisibleReels: Number(e.target.value) })} />
              </AdminFormField>
              <AdminFormField label="Background theme" htmlFor="set-bg">
                <AdminSelect id="set-bg" value={settings.backgroundTheme} onChange={(e) => setSettings({ ...settings, backgroundTheme: e.target.value as StoryBgTheme })}>
                  <option value="white">Pure White</option>
                  <option value="ivory">Porcelain Ivory</option>
                  <option value="linen">Warm Linen</option>
                </AdminSelect>
              </AdminFormField>
            </div>
            <div className="adm-field-grid">
              <label className="adm-check-label">
                <input type="checkbox" checked={settings.showStories} onChange={(e) => setSettings({ ...settings, showStories: e.target.checked })} />
                Show circular Stories
              </label>
              <label className="adm-check-label">
                <input type="checkbox" checked={settings.showReels} onChange={(e) => setSettings({ ...settings, showReels: e.target.checked })} />
                Show Watch &amp; Buy reels
              </label>
              <label className="adm-check-label">
                <input type="checkbox" checked={settings.autoplay} onChange={(e) => setSettings({ ...settings, autoplay: e.target.checked })} />
                Autoplay inside viewer
              </label>
              <label className="adm-check-label">
                <input type="checkbox" checked={settings.showControls} onChange={(e) => setSettings({ ...settings, showControls: e.target.checked })} />
                Show navigation arrows
              </label>
            </div>
            <div>
              <button type="button" className="adm-button" disabled={!canWrite || savingSettings} onClick={() => void saveSettings()}>
                {savingSettings ? "Saving…" : "Save settings"}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Add/Edit Category Modal */}
      {catModal && (
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Story category">
          <div className="adm-modal-card" style={{ width: "min(520px, 100%)" }}>
            <div className="adm-modal-head">
              <h3>{catModal.id ? "Edit story category" : "New story category"}</h3>
              <button type="button" className="adm-secondary-button" onClick={() => setCatModal(null)}>Close</button>
            </div>
            <AdminFormField label="Category name" htmlFor="cat-name">
              <AdminInput id="cat-name" value={catModal.name ?? ""} onChange={(e) => setCatModal({ ...catModal, name: e.target.value })} />
            </AdminFormField>
            <AdminFormField label="Status" htmlFor="cat-status">
              <AdminSelect id="cat-status" value={catModal.status ?? "draft"} onChange={(e) => setCatModal({ ...catModal, status: e.target.value as StoryPublishStatus })}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </AdminSelect>
            </AdminFormField>
            <div className="adm-upload-box">
              <strong>Circular cover thumbnail</strong>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setCatUploading(0);
                  try {
                    const up = await uploadStoryMediaFile(file, "stories/covers", setCatUploading);
                    setCatModal((prev) => (prev ? { ...prev, coverImageUrl: up.publicUrl } : prev));
                  } catch (err) {
                    setError((err as Error).message);
                  } finally {
                    setCatUploading(null);
                  }
                }}
              />
              {catUploading !== null && <span className="adm-editor-note">Uploading {catUploading}%…</span>}
              {catModal.coverImageUrl && (
                <span className="adm-stories-circle" style={{ width: 72, height: 72 }}>
                  <Image src={catModal.coverImageUrl} alt="" fill sizes="72px" unoptimized />
                </span>
              )}
            </div>
            <div className="adm-row-actions">
              <button type="button" className="adm-button" onClick={() => void saveCategory()}>Save category</button>
              <button type="button" className="adm-secondary-button" onClick={() => setCatModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Story Modal */}
      {storyModal && (
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Story editor">
          <div className="adm-modal-card" style={{ width: "min(560px, 100%)" }}>
            <div className="adm-modal-head">
              <h3>{storyModal.id ? "Edit story" : "Add story"}</h3>
              <button type="button" className="adm-secondary-button" onClick={() => setStoryModal(null)}>Close</button>
            </div>
            <AdminFormField label="Story title" htmlFor="st-title">
              <AdminInput id="st-title" value={storyModal.title ?? ""} onChange={(e) => setStoryModal({ ...storyModal, title: e.target.value })} />
            </AdminFormField>
            <div className="adm-field-grid">
              <AdminFormField label="Category" htmlFor="st-cat">
                <AdminSelect id="st-cat" value={storyModal.categoryId ?? ""} onChange={(e) => setStoryModal({ ...storyModal, categoryId: e.target.value })}>
                  {snapshot.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </AdminSelect>
              </AdminFormField>
              <AdminFormField label="Media type" htmlFor="st-type">
                <AdminSelect id="st-type" value={storyModal.mediaType ?? "video"} onChange={(e) => setStoryModal({ ...storyModal, mediaType: e.target.value as StoryMediaType })}>
                  <option value="video">Video</option>
                  <option value="image">Image</option>
                </AdminSelect>
              </AdminFormField>
            </div>
            <div className="adm-upload-box">
              <strong>Upload {storyModal.mediaType === "image" ? "story image" : "story video (MP4)"}</strong>
              <input
                type="file"
                accept={storyModal.mediaType === "image" ? "image/jpeg,image/png,image/webp,image/avif" : "video/mp4,video/webm,video/quicktime"}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setStoryUploading(0);
                  try {
                    const folder = storyModal.mediaType === "image" ? "stories/images" : "stories/videos";
                    const up = await uploadStoryMediaFile(file, folder, setStoryUploading);
                    setStoryModal((prev) =>
                      prev ? { ...prev, mediaUrl: up.publicUrl, thumbnailUrl: prev.thumbnailUrl || (up.kind === "image" ? up.publicUrl : "") } : prev,
                    );
                  } catch (err) {
                    setError((err as Error).message);
                  } finally {
                    setStoryUploading(null);
                  }
                }}
              />
              {storyUploading !== null && <span className="adm-editor-note">Uploading {storyUploading}%…</span>}
              {storyModal.mediaUrl && <span className="adm-inline-success">Media uploaded ✓</span>}
            </div>
            <AdminFormField label="Description (optional)" htmlFor="st-desc">
              <AdminTextarea id="st-desc" rows={2} value={storyModal.description ?? ""} onChange={(e) => setStoryModal({ ...storyModal, description: e.target.value })} />
            </AdminFormField>
            <AdminFormField label="Status" htmlFor="st-status">
              <AdminSelect id="st-status" value={storyModal.status ?? "draft"} onChange={(e) => setStoryModal({ ...storyModal, status: e.target.value as StoryPublishStatus })}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </AdminSelect>
            </AdminFormField>
            <div className="adm-row-actions">
              <button type="button" className="adm-button" onClick={() => void saveStory()}>Save story</button>
              <button type="button" className="adm-secondary-button" onClick={() => setStoryModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Reel Modal */}
      {editingReel && (
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Edit reel">
          <div className="adm-modal-card" style={{ width: "min(960px, 100%)" }}>
            <div className="adm-modal-head">
              <h3>Edit reel</h3>
              <button type="button" className="adm-secondary-button" onClick={() => setEditingReel(null)}>Close</button>
            </div>
            <ReelEditorForm
              reel={editingReel}
              categories={snapshot.categories}
              availableProducts={snapshot.availableProducts}
              canWrite={canWrite}
              onDone={() => setEditingReel(null)}
            />
          </div>
        </div>
      )}
    </>
  );
}
