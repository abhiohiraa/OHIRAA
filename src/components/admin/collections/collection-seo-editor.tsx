"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo, useState } from "react";
import {
  AdminFormField,
  AdminInput,
  AdminPageHeader,
  AdminSelect,
  AdminStatusBadge,
  AdminTextarea,
} from "../admin-ui";
import { RichTextEditor } from "../products/rich-text-editor";
import {
  CATEGORY_SEO_TEMPLATES,
  inferTemplateKey,
} from "@/lib/collection-seo/templates";
import {
  FAQ_WORD_TARGET,
  INTRO_WORD_TARGET,
  SECTION_TYPE_LABELS,
  SECTION_WORD_TARGETS,
  type CollectionContentSection,
  type CollectionContentStatus,
  type CollectionFaqItem,
  type CollectionSectionType,
  type CollectionSeoRecord,
  type KnownCollectionRef,
} from "@/lib/collection-seo/types";
import {
  computeContentCompletion,
  countWords,
} from "@/lib/collection-seo/utils";
import { stripHtmlToPlainText } from "@/lib/sanitize-html";

type Props = {
  initialRecord: CollectionSeoRecord;
  allCollections: KnownCollectionRef[];
  schemaReady: boolean;
  backendMessage?: string;
  embedded?: boolean;
};

function makeId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function CollectionSeoEditor({
  initialRecord,
  allCollections,
  schemaReady,
  backendMessage,
  embedded = false,
}: Props) {
  const [draft, setDraft] = useState<CollectionSeoRecord>(() => structuredClone(initialRecord));
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [templateKey, setTemplateKey] = useState(() =>
    inferTemplateKey(initialRecord.slug, initialRecord.routePath),
  );
  const [relatedSearch, setRelatedSearch] = useState("");
  const [newSectionType, setNewSectionType] = useState<CollectionSectionType>("about");

  const completion = useMemo(() => computeContentCompletion(draft), [draft]);

  const subcategoryLinks = useMemo(
    () =>
      allCollections.filter(
        (c) =>
          c.pageType === "subcategory" ||
          c.pageType === "main" ||
          c.pageType === "curated",
      ),
    [allCollections],
  );

  const filteredRelatedCandidates = useMemo(() => {
    const q = relatedSearch.trim().toLowerCase();
    return allCollections.filter(
      (c) =>
        c.slug !== draft.slug &&
        !draft.relatedCollectionIds.includes(c.slug) &&
        (!q || c.title.toLowerCase().includes(q) || c.routePath.toLowerCase().includes(q)),
    );
  }, [allCollections, draft.slug, draft.relatedCollectionIds, relatedSearch]);

  const bySlug = useMemo(
    () => new Map(allCollections.map((c) => [c.slug, c])),
    [allCollections],
  );

  function patch(change: Partial<CollectionSeoRecord>) {
    setDraft((prev) => ({ ...prev, ...change }));
    setNotice(null);
  }

  function applyTemplate() {
    const tpl = CATEGORY_SEO_TEMPLATES[templateKey];
    if (!tpl) return;
    if (
      (draft.shortDescription || draft.contentSections.length || draft.faqItems.length) &&
      !window.confirm(
        `Replace current draft content with the "${tpl.label}" starter template? You can still review and edit everything before publishing.`,
      )
    ) {
      return;
    }
    patch({
      shortDescription: tpl.shortDescription,
      seoContent: tpl.seoContent,
      contentSections: structuredClone(tpl.contentSections),
      faqItems: structuredClone(tpl.faqItems),
      relatedCollectionIds: tpl.relatedCollectionIds.filter((s) => s !== draft.slug),
    });
    setNotice({
      kind: "ok",
      text: `Loaded "${tpl.label}" starter template into draft. Review and customize before publishing.`,
    });
  }

  function updateSection(id: string, change: Partial<CollectionContentSection>) {
    patch({
      contentSections: draft.contentSections.map((s) => (s.id === id ? { ...s, ...change } : s)),
    });
  }

  function moveSection(index: number, delta: number) {
    const next = [...draft.contentSections];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    patch({
      contentSections: next.map((s, idx) => ({ ...s, order: (idx + 1) * 10 })),
    });
  }

  function addSection() {
    const newSec: CollectionContentSection = {
      id: makeId("sec"),
      type: newSectionType,
      heading: SECTION_TYPE_LABELS[newSectionType],
      bodyHtml: "",
      enabled: true,
      order: (draft.contentSections.length + 1) * 10,
      ...(newSectionType === "styles" ? { styles: [] } : {}),
    };
    patch({ contentSections: [...draft.contentSections, newSec] });
  }

  function addStyleItem(sectionId: string) {
    patch({
      contentSections: draft.contentSections.map((s) =>
        s.id === sectionId
          ? {
              ...s,
              styles: [
                ...(s.styles ?? []),
                { id: makeId("style"), label: "", description: "", href: "" },
              ],
            }
          : s,
      ),
    });
  }

  function updateStyleItem(
    sectionId: string,
    styleId: string,
    change: { label?: string; description?: string; href?: string },
  ) {
    patch({
      contentSections: draft.contentSections.map((s) =>
        s.id === sectionId
          ? {
              ...s,
              styles: (s.styles ?? []).map((st) => (st.id === styleId ? { ...st, ...change } : st)),
            }
          : s,
      ),
    });
  }

  function removeStyleItem(sectionId: string, styleId: string) {
    patch({
      contentSections: draft.contentSections.map((s) =>
        s.id === sectionId
          ? { ...s, styles: (s.styles ?? []).filter((st) => st.id !== styleId) }
          : s,
      ),
    });
  }

  function addFaq() {
    const item: CollectionFaqItem = {
      id: makeId("faq"),
      question: "",
      answer: "",
      enabled: true,
      order: (draft.faqItems.length + 1) * 10,
    };
    patch({ faqItems: [...draft.faqItems, item] });
  }

  function updateFaq(id: string, change: Partial<CollectionFaqItem>) {
    patch({
      faqItems: draft.faqItems.map((f) => (f.id === id ? { ...f, ...change } : f)),
    });
  }

  function moveFaq(index: number, delta: number) {
    const next = [...draft.faqItems];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    patch({ faqItems: next.map((f, idx) => ({ ...f, order: (idx + 1) * 10 })) });
  }

  function moveRelated(index: number, delta: number) {
    const next = [...draft.relatedCollectionIds];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    patch({ relatedCollectionIds: next });
  }

  async function persist(nextStatus: CollectionContentStatus) {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/collection-seo/${encodeURIComponent(draft.slug)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: draft.title,
          thumbnailUrl: draft.thumbnailUrl,
          shortDescription: draft.shortDescription,
          seoContent: draft.seoContent,
          contentSections: draft.contentSections,
          faqItems: draft.faqItems,
          relatedCollectionIds: draft.relatedCollectionIds,
          seoTitle: draft.seoTitle,
          metaDescription: draft.metaDescription,
          canonicalUrl: draft.canonicalUrl,
          ogImageUrl: draft.ogImageUrl,
          robotsIndex: draft.robotsIndex,
          robotsFollow: draft.robotsFollow,
          contentEnabled: draft.contentEnabled,
          contentStatus: nextStatus,
          readMoreEnabled: draft.readMoreEnabled,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        record?: CollectionSeoRecord;
        error?: string;
      };
      if (!res.ok || !json.record) {
        setNotice({ kind: "error", text: json.error || "Unable to save collection SEO content." });
        return;
      }
      setDraft(json.record);
      setNotice({
        kind: "ok",
        text:
          nextStatus === "published"
            ? "Published! Storefront page and sitemap have been revalidated."
            : "Draft saved to Supabase. It is hidden from the public storefront until published.",
      });
    } catch {
      setNotice({ kind: "error", text: "Network error while saving. Please try again." });
    } finally {
      setSaving(false);
    }
  }

  const previewSlugHref = `/admin/collections/${encodeURIComponent(draft.slug)}/preview`;
  const effectiveCanonical = draft.canonicalUrl || `https://ohiraa.com${draft.routePath}`;
  const statusLabel = draft.contentStatus === "published" ? "Published" : "Draft";

  return (
    <div className="adm-seo-editor">
      {!embedded && (
        <AdminPageHeader
          title={`${draft.title} · Content & SEO`}
          description={`Manage editorial copy, FAQs, related collections, and search listing for ${draft.routePath}`}
          icon="collections"
          action={
            <Link className="adm-secondary-button" href="/admin/collections">
              Back to collections
            </Link>
          }
        />
      )}

      {!schemaReady && (
        <div className="adm-product-notice" role="status">
          <strong>Database migration required:</strong>{" "}
          {backendMessage ??
            "Run supabase/migrations/20261230000000_collection_seo_content.sql in Supabase to enable saving and publishing."}
        </div>
      )}

      {/* Status & live word count summary */}
      <section className="adm-panel">
        <div className="adm-panel-head">
          <h2>Collection Content &amp; SEO</h2>
          <AdminStatusBadge>{statusLabel}</AdminStatusBadge>
        </div>
        <div className="adm-editor-body">
          <div className="adm-seo-summary-grid">
            <div className="adm-seo-metric">
              <small>Visible editorial words</small>
              <strong>{completion.totalWords}</strong>
              <span>
                Target for {draft.pageType}: {completion.target.min}–{completion.target.max} words{" "}
                {completion.status === "short"
                  ? "(below target)"
                  : completion.status === "long"
                    ? "(above target)"
                    : "(on target)"}
              </span>
            </div>
            <div className="adm-seo-metric">
              <small>Introduction words</small>
              <strong>{completion.introWords}</strong>
              <span>Recommended: {INTRO_WORD_TARGET.min}–{INTRO_WORD_TARGET.max}</span>
            </div>
            <div className="adm-seo-metric">
              <small>FAQ words</small>
              <strong>{completion.faqWords}</strong>
              <span>Recommended: {FAQ_WORD_TARGET.min}–{FAQ_WORD_TARGET.max}</span>
            </div>
            <div className="adm-seo-metric">
              <small>Content completion</small>
              <strong>{completion.percent}%</strong>
              <div className="adm-seo-progress" aria-hidden="true">
                <span style={{ width: `${completion.percent}%` }} />
              </div>
            </div>
          </div>

          <p className="adm-editor-note">
            Word count targets are informational editorial guidelines and never prevent publishing. Only visible editorial content is counted.
          </p>

          <div className="adm-seo-checklist">
            {completion.checklist.map((item) => (
              <span
                key={item.key}
                className={`adm-seo-check ${item.done ? "is-done" : ""}`}
              >
                {item.done ? "✓" : "○"} {item.label}
              </span>
            ))}
          </div>

          <div className="adm-seo-toggles">
            <label className="adm-check-label">
              <input
                type="checkbox"
                checked={draft.contentEnabled}
                onChange={(e) => patch({ contentEnabled: e.target.checked })}
              />
              Display SEO content on storefront when published
            </label>
            <label className="adm-check-label">
              <input
                type="checkbox"
                checked={draft.readMoreEnabled}
                onChange={(e) => patch({ readMoreEnabled: e.target.checked })}
              />
              Enable optional Read More / Read Less toggle for long descriptions
            </label>
          </div>

          <div className="adm-seo-template-bar">
            <AdminFormField label="Starter template" htmlFor="seo-template-select">
              <AdminSelect
                id="seo-template-select"
                value={templateKey}
                onChange={(e) => setTemplateKey(e.target.value)}
              >
                {Object.values(CATEGORY_SEO_TEMPLATES).map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.label}
                  </option>
                ))}
              </AdminSelect>
            </AdminFormField>
            <button type="button" className="adm-secondary-button" onClick={applyTemplate}>
              Load category template
            </button>
          </div>
        </div>
      </section>

      {/* General Content */}
      <section className="adm-panel">
        <div className="adm-panel-head">
          <h2>General content</h2>
        </div>
        <div className="adm-editor-body">
          <AdminFormField label="Collection title" htmlFor="seo-collection-title">
            <AdminInput
              id="seo-collection-title"
              value={draft.title}
              onChange={(e) => patch({ title: e.target.value })}
            />
          </AdminFormField>

          <AdminFormField
            label={`Short introduction (displayed below H1) · ${completion.introWords} words (recommended ${INTRO_WORD_TARGET.min}–${INTRO_WORD_TARGET.max})`}
            htmlFor="seo-short-intro"
          >
            <AdminTextarea
              id="seo-short-intro"
              rows={3}
              value={draft.shortDescription}
              placeholder="Discover the OHIRAA collection of exquisitely crafted jewellery..."
              onChange={(e) => patch({ shortDescription: e.target.value })}
            />
          </AdminFormField>

          <AdminFormField
            label="Main collection description (rich text)"
            htmlFor="seo-main-rte"
          >
            <RichTextEditor
              id="seo-main-rte"
              value={draft.seoContent}
              onChange={(html) => patch({ seoContent: html })}
              placeholder="Write a concise luxury overview of this collection..."
            />
          </AdminFormField>
        </div>
      </section>

      {/* Configurable Content Sections */}
      <section className="adm-panel">
        <div className="adm-panel-head">
          <h2>Content sections</h2>
        </div>
        <div className="adm-editor-body">
          {draft.contentSections.length === 0 && (
            <p className="adm-editor-note">
              No content sections configured yet. Load a starter template above or add a section below.
            </p>
          )}

          {draft.contentSections.map((section, idx) => {
            const target = SECTION_WORD_TARGETS[section.type];
            const sectionWords =
              countWords(section.heading) +
              countWords(stripHtmlToPlainText(section.bodyHtml)) +
              (section.styles ?? []).reduce(
                (acc, st) => acc + countWords(st.label) + countWords(st.description),
                0,
              );
            return (
              <div className="adm-editor-subrow adm-seo-section-card" key={section.id}>
                <div className="adm-seo-section-head">
                  <div>
                    <strong>{SECTION_TYPE_LABELS[section.type]}</strong>
                    <small>
                      {sectionWords} words · Target {target.min}–{target.max}
                    </small>
                  </div>
                  <div className="adm-row-actions">
                    <label className="adm-check-label">
                      <input
                        type="checkbox"
                        checked={section.enabled}
                        onChange={(e) => updateSection(section.id, { enabled: e.target.checked })}
                      />
                      Show
                    </label>
                    <button
                      type="button"
                      className="adm-secondary-button"
                      disabled={idx === 0}
                      onClick={() => moveSection(idx, -1)}
                    >
                      Up
                    </button>
                    <button
                      type="button"
                      className="adm-secondary-button"
                      disabled={idx === draft.contentSections.length - 1}
                      onClick={() => moveSection(idx, 1)}
                    >
                      Down
                    </button>
                    <button
                      type="button"
                      className="adm-secondary-button"
                      onClick={() =>
                        patch({
                          contentSections: draft.contentSections.filter((s) => s.id !== section.id),
                        })
                      }
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <AdminFormField label="Section heading (H2)" htmlFor={`sec-heading-${section.id}`}>
                  <AdminInput
                    id={`sec-heading-${section.id}`}
                    value={section.heading}
                    onChange={(e) => updateSection(section.id, { heading: e.target.value })}
                  />
                </AdminFormField>

                <AdminFormField label="Section content" htmlFor={`sec-body-${section.id}`}>
                  <RichTextEditor
                    id={`sec-body-${section.id}`}
                    value={section.bodyHtml}
                    onChange={(html) => updateSection(section.id, { bodyHtml: html })}
                    placeholder="Write helpful, accurate luxury jewellery guidance..."
                  />
                </AdminFormField>

                {section.type === "styles" && (
                  <div className="adm-seo-styles-editor">
                    <h4>Style cards &amp; internal subcategory links</h4>
                    {(section.styles ?? []).map((st) => (
                      <div className="adm-seo-style-row" key={st.id}>
                        <AdminInput
                          placeholder="Style title (e.g. Solitaire Rings)"
                          value={st.label}
                          onChange={(e) =>
                            updateStyleItem(section.id, st.id, { label: e.target.value })
                          }
                        />
                        <AdminSelect
                          value={st.href}
                          onChange={(e) =>
                            updateStyleItem(section.id, st.id, { href: e.target.value })
                          }
                        >
                          <option value="">No link (text only)</option>
                          {subcategoryLinks.map((c) => (
                            <option key={c.routePath} value={c.routePath}>
                              {c.title} ({c.routePath})
                            </option>
                          ))}
                        </AdminSelect>
                        <AdminTextarea
                          rows={2}
                          placeholder="Short description of this style..."
                          value={st.description}
                          onChange={(e) =>
                            updateStyleItem(section.id, st.id, { description: e.target.value })
                          }
                        />
                        <button
                          type="button"
                          className="adm-secondary-button"
                          onClick={() => removeStyleItem(section.id, st.id)}
                        >
                          Remove style
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      className="adm-secondary-button"
                      onClick={() => addStyleItem(section.id)}
                    >
                      + Add style card
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          <div className="adm-seo-add-bar">
            <AdminSelect
              value={newSectionType}
              onChange={(e) => setNewSectionType(e.target.value as CollectionSectionType)}
            >
              {(Object.keys(SECTION_TYPE_LABELS) as CollectionSectionType[]).map((t) => (
                <option key={t} value={t}>
                  {SECTION_TYPE_LABELS[t]}
                </option>
              ))}
            </AdminSelect>
            <button type="button" className="adm-secondary-button" onClick={addSection}>
              + Add section
            </button>
          </div>
        </div>
      </section>

      {/* FAQ Management */}
      <section className="adm-panel">
        <div className="adm-panel-head">
          <h2>Frequently asked questions</h2>
          <span className="adm-editor-note">
            {completion.faqWords} words · Target {FAQ_WORD_TARGET.min}–{FAQ_WORD_TARGET.max}
          </span>
        </div>
        <div className="adm-editor-body">
          {draft.faqItems.length === 0 && (
            <p className="adm-editor-note">No FAQs added yet.</p>
          )}
          {draft.faqItems.map((faq, idx) => (
            <div className="adm-editor-subrow adm-seo-section-card" key={faq.id}>
              <div className="adm-seo-section-head">
                <strong>FAQ {idx + 1}</strong>
                <div className="adm-row-actions">
                  <label className="adm-check-label">
                    <input
                      type="checkbox"
                      checked={faq.enabled}
                      onChange={(e) => updateFaq(faq.id, { enabled: e.target.checked })}
                    />
                    Show
                  </label>
                  <button
                    type="button"
                    className="adm-secondary-button"
                    disabled={idx === 0}
                    onClick={() => moveFaq(idx, -1)}
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    className="adm-secondary-button"
                    disabled={idx === draft.faqItems.length - 1}
                    onClick={() => moveFaq(idx, 1)}
                  >
                    Down
                  </button>
                  <button
                    type="button"
                    className="adm-secondary-button"
                    onClick={() =>
                      patch({ faqItems: draft.faqItems.filter((f) => f.id !== faq.id) })
                    }
                  >
                    Delete
                  </button>
                </div>
              </div>
              <AdminFormField label="Question" htmlFor={`faq-q-${faq.id}`}>
                <AdminInput
                  id={`faq-q-${faq.id}`}
                  value={faq.question}
                  placeholder="What types of rings are available?"
                  onChange={(e) => updateFaq(faq.id, { question: e.target.value })}
                />
              </AdminFormField>
              <AdminFormField label="Answer" htmlFor={`faq-a-${faq.id}`}>
                <AdminTextarea
                  id={`faq-a-${faq.id}`}
                  rows={3}
                  value={faq.answer}
                  placeholder="Answer based strictly on the actual collection..."
                  onChange={(e) => updateFaq(faq.id, { answer: e.target.value })}
                />
              </AdminFormField>
            </div>
          ))}
          <button type="button" className="adm-secondary-button" onClick={addFaq}>
            + Add FAQ
          </button>
        </div>
      </section>

      {/* Related Collections */}
      <section className="adm-panel">
        <div className="adm-panel-head">
          <h2>Related collections</h2>
        </div>
        <div className="adm-editor-body">
          <AdminFormField label="Search existing collections" htmlFor="seo-related-search">
            <AdminInput
              id="seo-related-search"
              type="search"
              placeholder="Search by title or path..."
              value={relatedSearch}
              onChange={(e) => setRelatedSearch(e.target.value)}
            />
          </AdminFormField>

          <div className="adm-collection-pick adm-seo-related-pick">
            {filteredRelatedCandidates.slice(0, 8).map((c) => (
              <div className="adm-collection-product" key={c.slug}>
                <Image src={c.image} alt="" width={36} height={36} />
                <span>
                  <strong>{c.title}</strong>
                  <small>{c.routePath}</small>
                </span>
                <button
                  type="button"
                  className="adm-secondary-button"
                  onClick={() =>
                    patch({ relatedCollectionIds: [...draft.relatedCollectionIds, c.slug] })
                  }
                >
                  Add
                </button>
              </div>
            ))}
          </div>

          <h3>Selected related collections ({draft.relatedCollectionIds.length})</h3>
          {draft.relatedCollectionIds.length === 0 && (
            <p className="adm-editor-note">No related collections selected.</p>
          )}
          {draft.relatedCollectionIds.map((slug, idx) => {
            const ref = bySlug.get(slug);
            if (!ref) return null;
            return (
              <div className="adm-collection-product" key={slug}>
                <Image src={ref.image} alt="" width={36} height={36} />
                <span>
                  <strong>{ref.title}</strong>
                  <small>{ref.routePath}</small>
                </span>
                <div className="adm-row-actions">
                  <button
                    type="button"
                    className="adm-secondary-button"
                    disabled={idx === 0}
                    onClick={() => moveRelated(idx, -1)}
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    className="adm-secondary-button"
                    disabled={idx === draft.relatedCollectionIds.length - 1}
                    onClick={() => moveRelated(idx, 1)}
                  >
                    Down
                  </button>
                  <button
                    type="button"
                    className="adm-secondary-button"
                    onClick={() =>
                      patch({
                        relatedCollectionIds: draft.relatedCollectionIds.filter((s) => s !== slug),
                      })
                    }
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Search Engine Listing */}
      <section className="adm-panel">
        <div className="adm-panel-head">
          <h2>Search engine listing</h2>
        </div>
        <div className="adm-editor-body">
          <div className="adm-search-preview">
            <small>{effectiveCanonical}</small>
            <strong>{draft.seoTitle || `${draft.title} | OHIRAA`}</strong>
            <p>{draft.metaDescription || draft.shortDescription}</p>
          </div>

          <AdminFormField
            label={`SEO page title · ${draft.seoTitle.length} / 60 recommended characters`}
            htmlFor="seo-title"
          >
            <AdminInput
              id="seo-title"
              value={draft.seoTitle}
              placeholder={`${draft.title} | OHIRAA Fine Jewellery`}
              onChange={(e) => patch({ seoTitle: e.target.value })}
            />
          </AdminFormField>

          <AdminFormField
            label={`Meta description · ${draft.metaDescription.length} / 155 recommended characters`}
            htmlFor="seo-meta-description"
          >
            <AdminTextarea
              id="seo-meta-description"
              rows={3}
              value={draft.metaDescription}
              onChange={(e) => patch({ metaDescription: e.target.value })}
            />
          </AdminFormField>

          <div className="adm-field-grid">
            <AdminFormField label="URL handle (preserved)" htmlFor="seo-route-path">
              <AdminInput id="seo-route-path" value={draft.routePath} readOnly />
            </AdminFormField>
            <AdminFormField label="Canonical URL (optional override)" htmlFor="seo-canonical-url">
              <AdminInput
                id="seo-canonical-url"
                type="url"
                value={draft.canonicalUrl}
                placeholder={`https://ohiraa.com${draft.routePath}`}
                onChange={(e) => patch({ canonicalUrl: e.target.value })}
              />
            </AdminFormField>
          </div>

          <AdminFormField label="Social sharing image (OG image URL)" htmlFor="seo-og-image">
            <AdminInput
              id="seo-og-image"
              value={draft.ogImageUrl}
              placeholder="/assets/categories/rings-poster.png"
              onChange={(e) => patch({ ogImageUrl: e.target.value })}
            />
          </AdminFormField>

          <div className="adm-seo-toggles">
            <label className="adm-check-label">
              <input
                type="checkbox"
                checked={draft.robotsIndex}
                onChange={(e) => patch({ robotsIndex: e.target.checked })}
              />
              Allow search engines to index this page (index)
            </label>
            <label className="adm-check-label">
              <input
                type="checkbox"
                checked={draft.robotsFollow}
                onChange={(e) => patch({ robotsFollow: e.target.checked })}
              />
              Allow search engines to follow links (follow)
            </label>
          </div>
        </div>
      </section>

      {notice && (
        <p
          role={notice.kind === "error" ? "alert" : "status"}
          className={`adm-product-notice ${notice.kind === "error" ? "adm-seo-error" : "adm-seo-ok"}`}
        >
          {notice.text}
        </p>
      )}

      <div className="adm-seo-action-bar">
        <button
          type="button"
          className="adm-secondary-button"
          disabled={saving || !schemaReady}
          onClick={() => persist("draft")}
        >
          {saving ? "Saving…" : "Save draft"}
        </button>
        <button
          type="button"
          className="adm-button"
          disabled={saving || !schemaReady}
          onClick={() => persist("published")}
        >
          {saving ? "Publishing…" : "Publish changes"}
        </button>
        {draft.contentStatus === "published" && (
          <button
            type="button"
            className="adm-secondary-button"
            disabled={saving || !schemaReady}
            onClick={() => persist("draft")}
          >
            Unpublish
          </button>
        )}
        <Link className="adm-secondary-button" href={previewSlugHref} target="_blank">
          Preview storefront
        </Link>
        <Link className="adm-secondary-button" href={draft.routePath} target="_blank">
          View live page
        </Link>
      </div>
    </div>
  );
}
