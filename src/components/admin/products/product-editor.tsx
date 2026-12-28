"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { collectionLabels, type CollectionSlug } from "@/lib/collection-catalogs";
import {
  resolveJewelleryTypeFromHierarchy,
  type JewelleryType,
  type ProductAttributeKey,
} from "@/lib/product-attributes";
import {
  duplicateProductDraft,
  emptyProduct,
  validateProductForDraft,
  validateProductForPublish,
  type AdminProduct,
  type ProductStatus,
} from "@/lib/admin/services/products";
import type { AdminBackendStatus, TaxonomySnapshot } from "@/lib/admin/services/supabase-products";
import { sanitizeRichTextHtml, stripHtmlToPlainText } from "@/lib/sanitize-html";
import { formatUsd } from "@/lib/currency";
import { RichTextEditor } from "./rich-text-editor";
import { MediaManager } from "./media-manager";
import { VariantEditor } from "./variant-editor";
import { PRODUCT_ATTRIBUTE_REGISTRY } from "@/lib/product-attributes";
import { AdminFormField, AdminInput, AdminSelect, AdminStatusBadge, AdminTextarea } from "../admin-ui";

type AttrFieldDef = {
  key: string;
  label: string;
  type: "text" | "number" | "select";
  options?: string[];
  unit?: string;
};

const COMMON_ATTR_FIELDS: AttrFieldDef[] = [
  { key: "metal_type", label: "Metal type", type: "select", options: ["Gold", "Platinum", "Silver"] },
  { key: "metal_color", label: "Metal color", type: "select", options: ["Yellow Gold", "White Gold", "Rose Gold", "Platinum", "Silver"] },
  { key: "metal_purity", label: "Gold purity / Karat", type: "select", options: ["9K", "12K", "14K", "18K", "22K", "925 Silver", "Platinum 950"] },
  { key: "gross_weight", label: "Gross weight", type: "number", unit: "g" },
  { key: "net_metal_weight", label: "Net metal weight", type: "number", unit: "g" },
  { key: "total_diamond_weight", label: "Diamond weight", type: "number", unit: "ct" },
  { key: "stone_type", label: "Stone type", type: "select", options: ["Lab-Grown Diamond", "Natural Diamond", "Gemstone", "Pearl", "None"] },
  { key: "diamond_shape", label: "Stone shape", type: "select", options: ["Round", "Oval", "Emerald", "Pear", "Princess", "Marquise", "Cushion", "Radiant", "Heart", "Asscher"] },
  { key: "diamond_clarity", label: "Stone clarity", type: "select", options: ["FL", "IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2"] },
  { key: "diamond_color", label: "Stone color", type: "select", options: ["D", "E", "F", "G", "H", "I", "J", "Fancy"] },
  { key: "stone_setting", label: "Stone setting", type: "select", options: ["Prong", "Bezel", "Pavé", "Channel", "Halo", "Tension", "Flush"] },
  { key: "certification", label: "Certification", type: "select", options: ["IGI", "GIA", "SGL", "In-House Spec Sheet", "Pending"] },
  { key: "jewelry_finish", label: "Jewelry finish", type: "select", options: ["High Polish", "Matte / Brushed", "Satin", "Hammered", "Vintage"] },
];

const CATEGORY_ATTR_FIELDS: Partial<Record<JewelleryType, AttrFieldDef[]>> = {
  ring: [
    { key: "ring_size", label: "Ring size", type: "text" },
    { key: "ring_width", label: "Ring width", type: "number", unit: "mm" },
    { key: "band_width", label: "Band width", type: "number", unit: "mm" },
    { key: "setting_type", label: "Setting type", type: "select", options: ["Cathedral", "Low Profile", "High Set", "Flush", "Bezel", "Solitaire"] },
  ],
  necklace: [
    { key: "necklace_length", label: "Necklace length", type: "text", unit: "in" },
    { key: "chain_type", label: "Chain type", type: "select", options: ["Cable", "Box", "Curb", "Rope", "Snake", "Figaro", "Tennis"] },
    { key: "chain_length", label: "Chain length", type: "text", unit: "in" },
    { key: "pendant_dimensions", label: "Pendant dimensions", type: "text", unit: "mm" },
    { key: "clasp_type", label: "Clasp type", type: "select", options: ["Lobster", "Spring Ring", "Box Clasp", "Magnetic", "Toggle"] },
  ],
  bracelet: [
    { key: "bracelet_length", label: "Bracelet length", type: "text", unit: "in" },
    { key: "bracelet_width", label: "Bracelet width", type: "number", unit: "mm" },
    { key: "clasp_type", label: "Clasp type", type: "select", options: ["Box with Safety", "Lobster", "Hinged", "Toggle", "Open Cuff"] },
  ],
  earring: [
    { key: "earring_style", label: "Earring style", type: "select", options: ["Stud", "Hoop", "Huggie", "Drop", "Dangle", "Chandelier", "Statement"] },
    { key: "earring_back_type", label: "Earring back type", type: "select", options: ["Push Back", "Screw Back", "La Poussette", "Hinged Snap", "French Hook"] },
    { key: "earring_dimensions", label: "Earring dimensions", type: "text", unit: "mm" },
    { key: "single_or_pair", label: "Single or pair", type: "select", options: ["Pair", "Single"] },
  ],
};

const jewelleryTypes: JewelleryType[] = [
  "ring",
  "necklace",
  "bracelet",
  "earring",
  "watch",
  "brooch",
  "cufflinks",
  "shirt-studs",
];

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <section className="adm-panel adm-editor-section">
      <div className="adm-panel-head">
        <div>
          <h2>{title}</h2>
          {subtitle && <p className="adm-card-sub">{subtitle}</p>}
        </div>
      </div>
      <div className="adm-editor-body">{children}</div>
    </section>
  );
}

export function ProductEditor({
  product,
  duplicate = false,
  backendStatus,
  taxonomy,
}: {
  product?: AdminProduct;
  duplicate?: boolean;
  backendStatus: AdminBackendStatus;
  taxonomy: TaxonomySnapshot;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<AdminProduct>(() =>
    product
      ? duplicate
        ? duplicateProductDraft(product)
        : structuredClone(product)
      : emptyProduct(),
  );
  const [dirty, setDirty] = useState(false);
  const [slugEdited, setSlugEdited] = useState(Boolean(product && !duplicate));
  const [slugState, setSlugState] = useState<{ checking: boolean; available: boolean | null; reason: string }>({
    checking: false,
    available: null,
    reason: "",
  });
  const [saving, setSaving] = useState<null | "draft" | "save" | "publish">(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState<string>("");
  const [catQuery, setCatQuery] = useState("");
  const [colQuery, setColQuery] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewVariantIdx, setPreviewVariantIdx] = useState(0);
  const [variantColors, setVariantColors] = useState<string[]>(() => {
    const colors = new Set<string>();
    (product?.variants ?? []).forEach((v) => {
      Object.entries(v.options).forEach(([k, val]) => {
        if (k.toLowerCase().includes("color") && val.trim()) colors.add(val.trim());
      });
    });
    return [...colors];
  });

  const canPersist = backendStatus.configured && backendStatus.schemaReady && backendStatus.isAdmin;

  function update<K extends keyof AdminProduct>(key: K, value: AdminProduct[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
    setNotice("");
    setErrors([]);
  }

  function updateSpec(key: string, value: string) {
    setDraft((prev) => ({
      ...prev,
      specifications: {
        ...prev.specifications,
        [key as ProductAttributeKey]: value,
      },
    }));
    setDirty(true);
  }

  // Unsaved changes browser warning
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  // Live slug uniqueness check
  useEffect(() => {
    const slug = draft.slug.trim();
    if (!slug) return;
    const timer = window.setTimeout(async () => {
      setSlugState({ checking: true, available: null, reason: "" });
      try {
        const res = await fetch(
          `/api/admin/products/slug-check?slug=${encodeURIComponent(slug)}&excludeId=${encodeURIComponent(draft.id)}`,
        );
        const data = await res.json();
        setSlugState({ checking: false, available: Boolean(data.available), reason: data.reason || "" });
      } catch {
        setSlugState({ checking: false, available: null, reason: "" });
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [draft.slug, draft.id]);

  const displayedSlugState = draft.slug.trim()
    ? slugState
    : { checking: false, available: null as boolean | null, reason: "" };

  // Profit & margin calculation
  const pricingStats = useMemo(() => {
    const sell = Number(draft.price);
    const cost = Number(draft.costPerItem);
    if (!draft.price || !draft.costPerItem || !Number.isFinite(sell) || !Number.isFinite(cost) || sell <= 0) {
      return { profit: "—", margin: "—" };
    }
    const profit = sell - cost;
    const margin = (profit / sell) * 100;
    return { profit: formatUsd(profit), margin: `${margin.toFixed(1)}%` };
  }, [draft.price, draft.costPerItem]);

  const subcategoriesForSelected = useMemo(
    () => taxonomy.subcategories.filter((s) => s.categorySlug === draft.category),
    [taxonomy.subcategories, draft.category],
  );

  const filteredCategories = useMemo(() => {
    const q = catQuery.trim().toLowerCase();
    return taxonomy.categories.filter((c) => !q || c.name.toLowerCase().includes(q) || c.slug.includes(q));
  }, [taxonomy.categories, catQuery]);

  const filteredCollections = useMemo(() => {
    const q = colQuery.trim().toLowerCase();
    return taxonomy.collections.filter((c) => !q || c.title.toLowerCase().includes(q) || c.slug.includes(q));
  }, [taxonomy.collections, colQuery]);

  const categorySpecificFields = draft.jewelleryType ? (CATEGORY_ATTR_FIELDS[draft.jewelleryType] ?? []) : [];

  const publishChecklist = useMemo(() => {
    const issues = validateProductForPublish(draft);
    return { ready: issues.length === 0, issues };
  }, [draft]);

  function handleCategoryChange(categorySlug: CollectionSlug | "") {
    const nextType = resolveJewelleryTypeFromHierarchy(categorySlug || undefined) ?? "";
    setDraft((prev) => ({
      ...prev,
      category: categorySlug,
      subcategory: "",
      jewelleryType: nextType,
      productType: prev.productType || nextType,
    }));
    setDirty(true);
    setNotice("");
    setErrors([]);
  }

  function handleSubcategoryChange(subcategorySlug: string) {
    setDraft((prev) => ({
      ...prev,
      subcategory: subcategorySlug,
      jewelleryType:
        resolveJewelleryTypeFromHierarchy(prev.category || undefined, subcategorySlug) ?? prev.jewelleryType,
    }));
    setDirty(true);
  }

  function assignColorImageToVariants(colorValue: string, imageUrl: string) {
    setDraft((prev) => ({
      ...prev,
      variants: prev.variants.map((v) => {
        const matchesColor = Object.entries(v.options).some(
          ([k, val]) =>
            k.toLowerCase().includes("color") && val.trim().toLowerCase() === colorValue.trim().toLowerCase(),
        );
        return matchesColor ? { ...v, imagePaths: [imageUrl] } : v;
      }),
    }));
    setDirty(true);
  }

  function applyBasePriceToAllVariants() {
    if (!draft.price.trim()) return;
    setDraft((prev) => ({
      ...prev,
      variants: prev.variants.map((v) => ({
        ...v,
        price: prev.price,
        compareAtPrice: prev.compareAtPrice || v.compareAtPrice,
        costPerItem: prev.costPerItem || v.costPerItem,
      })),
    }));
    setDirty(true);
    setNotice(`Applied base pricing to all ${draft.variants.length} variant(s).`);
  }

  function addTag(raw: string) {
    const tag = raw.trim();
    if (!tag || draft.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) return;
    update("tags", [...draft.tags, tag]);
    setTagInput("");
  }

  async function submitProduct(intent: "draft" | "save" | "publish") {
    if (saving) return;
    setErrors([]);
    setNotice("");

    const candidate: AdminProduct = {
      ...draft,
      status: intent === "publish" ? "active" : intent === "draft" ? "draft" : (draft.status ?? "draft"),
      onlineStorePublished:
        intent === "publish" ? true : intent === "draft" ? false : draft.onlineStorePublished,
    };

    const validationErrors =
      intent === "publish" ? validateProductForPublish(candidate) : validateProductForDraft(candidate);

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (!canPersist) {
      setErrors([
        backendStatus.message ||
          "Database persistence is not ready. Apply the Supabase product migration and sign in with an admin account.",
      ]);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSaving(intent);
    try {
      const isEditingExisting = Boolean(draft.id && draft.source === "supabase" && !duplicate);
      const endpoint = isEditingExisting
        ? `/api/admin/products/${encodeURIComponent(draft.id)}`
        : "/api/admin/products";
      const method = isEditingExisting ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: candidate, intent, action: intent === "publish" ? "publish" : undefined }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrors(Array.isArray(data.errors) && data.errors.length ? data.errors : [data.error || "Save failed."]);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      setDirty(false);
      setDraft((prev) => ({
        ...prev,
        id: data.id ?? prev.id,
        slug: data.slug ?? prev.slug,
        status: data.status ?? candidate.status,
        onlineStorePublished: data.onlineStorePublished ?? candidate.onlineStorePublished,
        source: "supabase",
      }));
      setNotice(data.message || "Product saved.");
      if (!isEditingExisting && data.id) {
        router.replace(`/admin/products/${encodeURIComponent(data.id)}`);
      }
      router.refresh();
    } catch {
      setErrors(["Network error while saving product. No partial changes were applied."]);
    } finally {
      setSaving(null);
    }
  }

  function handleFormSubmit(event: FormEvent) {
    event.preventDefault();
    void submitProduct("save");
  }

  const featuredImg = draft.media.find((m) => m.kind === "image" && m.path.trim())?.path;
  const activePreviewVariant = draft.variants[previewVariantIdx];
  const previewImg = activePreviewVariant?.imagePaths?.[0] || featuredImg;
  const previewPrice = activePreviewVariant?.price || draft.price || "0.00";
  const seoTitleText = draft.seoTitle || draft.title || "Product title";
  const seoMetaText =
    draft.metaDescription ||
    draft.shortDescription ||
    stripHtmlToPlainText(draft.description).slice(0, 160) ||
    "Add a compelling description to improve search visibility.";

  return (
    <form onSubmit={handleFormSubmit} className="adm-shopify-form">
      {/* Sticky Top Action Bar */}
      <div className="adm-sticky-bar">
        <div className="adm-sticky-left">
          <Link href="/admin/products" className="adm-back-link">← Products</Link>
          <h1>{duplicate ? "Duplicate product" : product ? (draft.title || "Edit product") : "Add product"}</h1>
          <AdminStatusBadge>
            {draft.status === "active"
              ? "Active"
              : draft.status === "archived"
                ? "Archived"
                : "Draft"}
          </AdminStatusBadge>
          {dirty && <span className="adm-unsaved-pill">Unsaved changes</span>}
        </div>
        <div className="adm-sticky-actions">
          <button type="button" className="adm-secondary-button" onClick={() => setPreviewOpen(true)}>
            Preview product
          </button>
          <button
            type="button"
            className="adm-secondary-button"
            disabled={Boolean(saving)}
            onClick={() => void submitProduct("draft")}
          >
            {saving === "draft" ? "Saving…" : "Save as draft"}
          </button>
          <button type="submit" className="adm-secondary-button" disabled={Boolean(saving)}>
            {saving === "save" ? "Saving…" : "Save product"}
          </button>
          <button
            type="button"
            className="adm-button"
            disabled={Boolean(saving)}
            onClick={() => void submitProduct("publish")}
          >
            {saving === "publish" ? "Publishing…" : "Publish"}
          </button>
        </div>
      </div>

      {/* Real Connection Status Banner */}
      {!canPersist && (
        <div className="adm-product-notice" role="status">
          <strong>{!backendStatus.schemaReady ? "Migration required" : "Staff sign-in required"}</strong>
          <span>
            {" "}{backendStatus.message}{" "}
            {!backendStatus.authenticated && backendStatus.schemaReady && (
              <Link href="/admin/login" className="adm-text-link">Sign in →</Link>
            )}
          </span>
        </div>
      )}

      {errors.length > 0 && (
        <div className="adm-error-banner" role="alert">
          <strong>Please fix the following before continuing:</strong>
          <ul>
            {errors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {notice && (
        <div className="adm-success-banner" role="status">
          <span>{notice}</span>
          {draft.status === "active" && draft.onlineStorePublished && draft.slug && (
            <Link href={`/products/${draft.slug}`} className="adm-text-link" target="_blank">
              View on storefront →
            </Link>
          )}
        </div>
      )}

      {/* Two-column Shopify-inspired Layout (70% / 30%) */}
      <div className="adm-shopify-grid">
        {/* MAIN COLUMN (~70%) */}
        <div className="adm-editor-main">
          <Card title="Product information">
            <AdminFormField label="Product title" htmlFor="product-title">
              <AdminInput
                id="product-title"
                placeholder="e.g. Eternal Solitaire Ring"
                value={draft.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setDraft((prev) => ({
                    ...prev,
                    title,
                    slug: slugEdited ? prev.slug : slugify(title),
                  }));
                  setDirty(true);
                }}
              />
            </AdminFormField>

            <AdminFormField label="Short description" htmlFor="product-short">
              <AdminTextarea
                id="product-short"
                rows={2}
                placeholder="Brief one-line luxury summary displayed near the title."
                value={draft.shortDescription}
                onChange={(e) => update("shortDescription", e.target.value)}
              />
            </AdminFormField>

            <AdminFormField label="Full description" htmlFor="product-desc">
              <RichTextEditor
                id="product-desc"
                value={draft.description}
                onChange={(html) => update("description", html)}
              />
            </AdminFormField>

            <div className="adm-field-grid">
              <AdminFormField label="Product handle / URL slug" htmlFor="product-slug">
                <AdminInput
                  id="product-slug"
                  placeholder="eternal-solitaire-ring"
                  value={draft.slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    update("slug", slugify(e.target.value));
                  }}
                />
                <small className={displayedSlugState.available === false ? "adm-inline-error" : "adm-field-hint"}>
                  {displayedSlugState.checking
                    ? "Checking availability…"
                    : displayedSlugState.available === true
                      ? `Available · ohiraa.com/products/${draft.slug}`
                      : displayedSlugState.available === false
                        ? displayedSlugState.reason
                        : `URL: ohiraa.com/products/${draft.slug || "product-slug"}`}
                </small>
              </AdminFormField>

              <AdminFormField label="Product type" htmlFor="product-type-label">
                <AdminInput
                  id="product-type-label"
                  placeholder="e.g. Fine Ring, Tennis Bracelet"
                  value={draft.productType}
                  onChange={(e) => update("productType", e.target.value)}
                />
              </AdminFormField>
            </div>
          </Card>

          <Card
            title="Product media"
            subtitle="Drag to reorder. The first image is the featured image. Map images to metal colors to auto-switch on the storefront."
          >
            <MediaManager
              media={draft.media}
              metalColorOptions={variantColors}
              onChange={(media) => update("media", media)}
              onAssignColorImage={assignColorImageToVariants}
              canUpload={canPersist}
            />
          </Card>

          <Card
            title="Category & jewelry attributes"
            subtitle="Relevant specification fields appear automatically based on the selected category."
          >
            <div className="adm-field-grid">
              <AdminFormField label="Search & select category" htmlFor="cat-search">
                <AdminInput
                  id="cat-search"
                  placeholder="Filter categories..."
                  value={catQuery}
                  onChange={(e) => setCatQuery(e.target.value)}
                />
                <AdminSelect
                  id="product-category"
                  value={draft.category}
                  onChange={(e) => handleCategoryChange(e.target.value as CollectionSlug | "")}
                >
                  <option value="">Select category</option>
                  {filteredCategories.map((c) => (
                    <option key={c.slug} value={c.slug}>{c.name}</option>
                  ))}
                </AdminSelect>
              </AdminFormField>

              <AdminFormField label="Subcategory" htmlFor="product-subcategory">
                <AdminSelect
                  id="product-subcategory"
                  value={draft.subcategory}
                  disabled={!draft.category}
                  onChange={(e) => handleSubcategoryChange(e.target.value)}
                >
                  <option value="">Select subcategory</option>
                  {subcategoriesForSelected.map((sub) => (
                    <option key={sub.slug} value={sub.slug}>{sub.name}</option>
                  ))}
                </AdminSelect>
              </AdminFormField>
            </div>

            <div className="adm-field-grid">
              <AdminFormField label="Jewellery type" htmlFor="product-jtype">
                <AdminSelect
                  id="product-jtype"
                  value={draft.jewelleryType}
                  onChange={(e) => update("jewelleryType", e.target.value as JewelleryType | "")}
                >
                  <option value="">Select type</option>
                  {jewelleryTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </AdminSelect>
              </AdminFormField>
              <div className="adm-check-align">
                <label className="adm-check-label">
                  <input
                    type="checkbox"
                    checked={draft.hasDiamonds}
                    onChange={(e) => update("hasDiamonds", e.target.checked)}
                  />
                  Contains diamonds
                </label>
              </div>
            </div>

            <fieldset className="adm-checkbox-group">
              <legend>Additional categories</legend>
              {Object.entries(collectionLabels)
                .filter(([key]) => key !== draft.category)
                .map(([key, label]) => (
                  <label key={key}>
                    <input
                      type="checkbox"
                      checked={draft.additionalCategories.includes(key as CollectionSlug)}
                      onChange={(e) =>
                        update(
                          "additionalCategories",
                          e.target.checked
                            ? [...draft.additionalCategories, key as CollectionSlug]
                            : draft.additionalCategories.filter((v) => v !== key),
                        )
                      }
                    />
                    {label}
                  </label>
                ))}
            </fieldset>

            <h3 className="adm-subsection-title">Common jewelry attributes</h3>
            <div className="adm-field-grid adm-attr-grid">
              {COMMON_ATTR_FIELDS.map((field) => (
                <AdminFormField
                  key={field.key}
                  label={`${field.label}${field.unit ? ` (${field.unit})` : ""}`}
                  htmlFor={`attr-${field.key}`}
                >
                  {field.type === "select" ? (
                    <AdminSelect
                      id={`attr-${field.key}`}
                      value={String((draft.specifications as Record<string, unknown>)[field.key] ?? "")}
                      onChange={(e) => updateSpec(field.key, e.target.value)}
                    >
                      <option value="">Select...</option>
                      {field.options?.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </AdminSelect>
                  ) : (
                    <AdminInput
                      id={`attr-${field.key}`}
                      type={field.type === "number" ? "number" : "text"}
                      step={field.type === "number" ? "0.01" : undefined}
                      value={String((draft.specifications as Record<string, unknown>)[field.key] ?? "")}
                      onChange={(e) => updateSpec(field.key, e.target.value)}
                    />
                  )}
                </AdminFormField>
              ))}
            </div>

            {categorySpecificFields.length > 0 && (
              <>
                <h3 className="adm-subsection-title">
                  {draft.jewelleryType.charAt(0).toUpperCase() + draft.jewelleryType.slice(1)}-specific attributes
                </h3>
                <div className="adm-field-grid adm-attr-grid">
                  {categorySpecificFields.map((field) => (
                    <AdminFormField
                      key={field.key}
                      label={`${field.label}${field.unit ? ` (${field.unit})` : ""}`}
                      htmlFor={`attr-${field.key}`}
                    >
                      {field.type === "select" ? (
                        <AdminSelect
                          id={`attr-${field.key}`}
                          value={String((draft.specifications as Record<string, unknown>)[field.key] ?? "")}
                          onChange={(e) => updateSpec(field.key, e.target.value)}
                        >
                          <option value="">Select...</option>
                          {field.options?.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </AdminSelect>
                      ) : (
                        <AdminInput
                          id={`attr-${field.key}`}
                          type={field.type === "number" ? "number" : "text"}
                          step={field.type === "number" ? "0.01" : undefined}
                          value={String((draft.specifications as Record<string, unknown>)[field.key] ?? "")}
                          onChange={(e) => updateSpec(field.key, e.target.value)}
                        />
                      )}
                    </AdminFormField>
                  ))}
                </div>
              </>
            )}
          </Card>

          <Card title="Pricing">
            <div className="adm-pricing-grid">
              <AdminFormField label="Selling price" htmlFor="product-price">
                <AdminInput
                  id="product-price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={draft.price}
                  onChange={(e) => update("price", e.target.value)}
                />
              </AdminFormField>
              <AdminFormField label="Compare-at price" htmlFor="product-compare">
                <AdminInput
                  id="product-compare"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={draft.compareAtPrice}
                  onChange={(e) => update("compareAtPrice", e.target.value)}
                />
              </AdminFormField>
              <AdminFormField label="Cost per item" htmlFor="product-cost">
                <AdminInput
                  id="product-cost"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={draft.costPerItem}
                  onChange={(e) => update("costPerItem", e.target.value)}
                />
              </AdminFormField>
              <AdminFormField label="Currency" htmlFor="product-currency">
                <AdminSelect id="product-currency" value={draft.currency} disabled>
                  <option value="USD">USD</option>
                </AdminSelect>
              </AdminFormField>
            </div>

            <div className="adm-profit-row">
              <div>
                <span className="adm-eyebrow">Profit</span>
                <strong>{pricingStats.profit}</strong>
              </div>
              <div>
                <span className="adm-eyebrow">Margin</span>
                <strong>{pricingStats.margin}</strong>
              </div>
              <label className="adm-check-label">
                <input
                  type="checkbox"
                  checked={draft.taxable}
                  onChange={(e) => update("taxable", e.target.checked)}
                />
                Charge tax on this product
              </label>
              {draft.variants.length > 0 && (
                <button
                  type="button"
                  className="adm-secondary-button"
                  onClick={applyBasePriceToAllVariants}
                >
                  Apply to all variants
                </button>
              )}
            </div>
          </Card>

          <Card title="Inventory">
            <div className="adm-field-grid">
              <AdminFormField label="Base SKU (product prefix)" htmlFor="product-sku">
                <AdminInput
                  id="product-sku"
                  placeholder="001"
                  value={draft.sku}
                  onChange={(e) => update("sku", e.target.value)}
                />
              </AdminFormField>
              <AdminFormField label="Barcode (ISBN, UPC, GTIN)" htmlFor="product-barcode">
                <AdminInput
                  id="product-barcode"
                  placeholder="Optional"
                  value={draft.barcode}
                  onChange={(e) => update("barcode", e.target.value)}
                />
              </AdminFormField>
            </div>

            <div className="adm-field-grid">
              <AdminFormField label="Available quantity" htmlFor="product-qty">
                <AdminInput
                  id="product-qty"
                  type="number"
                  min="0"
                  step="1"
                  disabled={!draft.trackInventory}
                  value={draft.inventoryQuantity}
                  onChange={(e) => update("inventoryQuantity", e.target.value)}
                />
              </AdminFormField>
              <AdminFormField label="Low-stock threshold" htmlFor="product-lowstock">
                <AdminInput
                  id="product-lowstock"
                  type="number"
                  min="0"
                  step="1"
                  value={draft.lowStockThreshold}
                  onChange={(e) => update("lowStockThreshold", e.target.value)}
                />
              </AdminFormField>
            </div>

            <div className="adm-field-grid">
              <AdminFormField label="Inventory location" htmlFor="product-location">
                <AdminInput
                  id="product-location"
                  value={draft.inventoryLocation}
                  onChange={(e) => update("inventoryLocation", e.target.value)}
                />
              </AdminFormField>
              <div className="adm-check-stack">
                <label className="adm-check-label">
                  <input
                    type="checkbox"
                    checked={draft.trackInventory}
                    onChange={(e) => update("trackInventory", e.target.checked)}
                  />
                  Track inventory quantity
                </label>
                <label className="adm-check-label">
                  <input
                    type="checkbox"
                    checked={draft.continueSelling}
                    onChange={(e) => update("continueSelling", e.target.checked)}
                  />
                  Continue selling when out of stock
                </label>
              </div>
            </div>
          </Card>

          <Card
            title="Variants"
            subtitle="Add options like Ring Size, Gold Karat, and Metal Color to auto-generate combinations with unique SKUs."
          >
            <VariantEditor
              rows={draft.variants}
              onChange={(rows) => update("variants", rows)}
              attributes={PRODUCT_ATTRIBUTE_REGISTRY.filter((def) => def.supportsVariants)}
              jewelleryType={draft.jewelleryType}
              category={draft.category}
              prefix={draft.sku}
              price={draft.price}
              compareAtPrice={draft.compareAtPrice}
              costPerItem={draft.costPerItem}
              media={draft.media}
              onAxesColorsChange={setVariantColors}
            />
          </Card>

          <Card title="Search engine listing">
            <AdminFormField label={`SEO page title (${draft.seoTitle.length}/70)`} htmlFor="product-seo-title">
              <AdminInput
                id="product-seo-title"
                maxLength={70}
                placeholder={draft.title || "Eternal Solitaire Ring | OHIRAA"}
                value={draft.seoTitle}
                onChange={(e) => update("seoTitle", e.target.value)}
              />
            </AdminFormField>
            <AdminFormField
              label={`Meta description (${draft.metaDescription.length}/160)`}
              htmlFor="product-seo-meta"
            >
              <AdminTextarea
                id="product-seo-meta"
                rows={3}
                maxLength={160}
                placeholder="Write a concise summary for search engines."
                value={draft.metaDescription}
                onChange={(e) => update("metaDescription", e.target.value)}
              />
            </AdminFormField>
            <div className="adm-search-preview">
              <small>Search preview</small>
              <strong>{seoTitleText}</strong>
              <span className="adm-search-url">https://ohiraa.com/products/{draft.slug || "product-slug"}</span>
              <p>{seoMetaText}</p>
            </div>
          </Card>
        </div>

        {/* RIGHT SIDEBAR (~30%) */}
        <aside className="adm-editor-side">
          <Card title="Product status">
            <AdminFormField label="Status" htmlFor="product-status">
              <AdminSelect
                id="product-status"
                value={draft.status ?? "draft"}
                onChange={(e) => update("status", e.target.value as ProductStatus)}
              >
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </AdminSelect>
            </AdminFormField>
            <p className="adm-editor-note">
              {draft.status === "active"
                ? "Active products are eligible to display on the storefront when Online Store is enabled."
                : draft.status === "archived"
                  ? "Archived products are hidden from public listings."
                  : "Drafts are saved privately and hidden from the public storefront."}
            </p>
          </Card>

          <Card title="Publishing">
            <label className="adm-check-label">
              <input
                type="checkbox"
                checked={draft.onlineStorePublished}
                onChange={(e) => update("onlineStorePublished", e.target.checked)}
              />
              Online Store
            </label>
            <div className="adm-publish-checklist">
              <span className="adm-eyebrow">Publish checklist</span>
              {publishChecklist.ready ? (
                <p className="adm-inline-success">Ready to publish to OHIRAA.</p>
              ) : (
                <ul>
                  {publishChecklist.issues.slice(0, 5).map((issue) => (
                    <li key={issue}>{issue}</li>
                  ))}
                </ul>
              )}
            </div>
          </Card>

          <Card title="Product organization">
            <AdminFormField label="Vendor / Brand" htmlFor="product-vendor">
              <AdminInput
                id="product-vendor"
                value={draft.vendor}
                onChange={(e) => update("vendor", e.target.value)}
              />
            </AdminFormField>

            <div className="adm-org-block">
              <span className="adm-field-label">Collections</span>
              <AdminInput
                placeholder="Search collections..."
                value={colQuery}
                onChange={(e) => setColQuery(e.target.value)}
              />
              <div className="adm-scroll-checklist">
                {filteredCollections.map((col) => (
                  <label key={col.slug} className="adm-check-label">
                    <input
                      type="checkbox"
                      checked={draft.collectionSlugs.includes(col.slug)}
                      onChange={(e) =>
                        update(
                          "collectionSlugs",
                          e.target.checked
                            ? [...draft.collectionSlugs, col.slug]
                            : draft.collectionSlugs.filter((s) => s !== col.slug),
                        )
                      }
                    />
                    {col.title}
                  </label>
                ))}
              </div>
            </div>

            <div className="adm-org-block">
              <span className="adm-field-label">Tags</span>
              <div className="adm-inline-add">
                <AdminInput
                  placeholder="Add tag & press Enter"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTag(tagInput);
                    }
                  }}
                />
                <button type="button" className="adm-secondary-button" onClick={() => addTag(tagInput)}>
                  Add
                </button>
              </div>
              {draft.tags.length > 0 && (
                <div className="adm-chip-list">
                  {draft.tags.map((tag) => (
                    <span className="adm-value-chip" key={tag}>
                      <span>{tag}</span>
                      <button
                        type="button"
                        className="adm-chip-remove"
                        onClick={() => update("tags", draft.tags.filter((t) => t !== tag))}
                        aria-label={`Remove tag ${tag}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
              {taxonomy.tags.length > 0 && (
                <div className="adm-preset-row">
                  {taxonomy.tags
                    .filter((t) => !draft.tags.includes(t))
                    .slice(0, 6)
                    .map((t) => (
                      <button key={t} type="button" className="adm-preset-pill" onClick={() => addTag(t)}>
                        + {t}
                      </button>
                    ))}
                </div>
              )}
            </div>
          </Card>

          <Card title="Storefront preview">
            <div className="adm-draft-preview">
              {featuredImg ? (
                <div className="adm-preview-thumb">
                  <Image src={featuredImg} alt={draft.title || "Product"} fill sizes="280px" unoptimized />
                </div>
              ) : (
                <div className="adm-preview-empty">No featured image yet</div>
              )}
              <strong>{draft.title || "Untitled product"}</strong>
              <span className="adm-preview-price">
                {draft.price ? formatUsd(Number(draft.price)) : "Price not set"}
              </span>
              <p>{draft.shortDescription || "Add a short description to preview here."}</p>
              <button
                type="button"
                className="adm-secondary-button"
                style={{ width: "100%" }}
                onClick={() => setPreviewOpen(true)}
              >
                Open full preview
              </button>
            </div>
          </Card>
        </aside>
      </div>

      {/* Storefront Preview Modal (renders actual storefront structure + sanitized HTML) */}
      {previewOpen && (
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Storefront product preview">
          <div className="adm-modal-card adm-modal-storefront">
            <div className="adm-modal-head">
              <div>
                <span className="adm-eyebrow">Storefront preview ({draft.status ?? "draft"})</span>
                <h3>{draft.title || "Untitled product"}</h3>
              </div>
              <button type="button" className="adm-secondary-button" onClick={() => setPreviewOpen(false)}>
                Close preview
              </button>
            </div>

            <div className="adm-storefront-preview-grid">
              <div className="adm-storefront-preview-media">
                {previewImg ? (
                  <Image src={previewImg} alt={draft.title || "Preview"} fill sizes="460px" unoptimized />
                ) : (
                  <div className="adm-preview-empty">Upload an image to preview</div>
                )}
              </div>
              <div className="adm-storefront-preview-info">
                <p className="adm-preview-crumb">
                  Home › {draft.category ? collectionLabels[draft.category] : "Category"}
                  {draft.subcategory ? ` › ${draft.subcategory}` : ""} › {draft.title || "Product"}
                </p>
                <h2>{draft.title || "Untitled product"}</h2>
                <p className="adm-preview-price-lg">{formatUsd(Number(previewPrice) || 0)}</p>
                {draft.shortDescription && <p>{draft.shortDescription}</p>}

                {draft.variants.length > 0 && (
                  <AdminFormField label="Preview variant" htmlFor="preview-variant-select">
                    <AdminSelect
                      id="preview-variant-select"
                      value={String(previewVariantIdx)}
                      onChange={(e) => setPreviewVariantIdx(Number(e.target.value))}
                    >
                      {draft.variants.map((v, i) => (
                        <option key={v.sku || i} value={i}>
                          {Object.values(v.options).join(" / ")} — {v.sku} ({formatUsd(Number(v.price) || 0)})
                        </option>
                      ))}
                    </AdminSelect>
                  </AdminFormField>
                )}

                {draft.description && (
                  <div
                    className="adm-rte-preview"
                    dangerouslySetInnerHTML={{ __html: sanitizeRichTextHtml(draft.description) }}
                  />
                )}

                <dl className="adm-preview-specs">
                  {Object.entries(draft.specifications)
                    .filter(([, val]) => val !== null && val !== undefined && String(val).trim() !== "")
                    .map(([k, val]) => (
                      <div key={k}>
                        <dt>{k.replace(/_/g, " ")}</dt>
                        <dd>{String(val)}</dd>
                      </div>
                    ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
