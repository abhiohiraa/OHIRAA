"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { collectionLabels, type CollectionSlug } from "@/lib/collection-catalogs";
import { subcategoryCatalogCategories } from "@/lib/subcategory-routes";
import { getAttributeLabel, PRODUCT_ATTRIBUTE_REGISTRY, resolveJewelleryTypeFromHierarchy, type JewelleryType, type ProductAttributeKey } from "@/lib/product-attributes";
import { duplicateProductDraft, emptyProduct, validateProductDraft, type AdminProduct, type ProductStatus } from "@/lib/admin/services/products";
import { VariantEditor } from "./variant-editor";
import { AdminFormField, AdminInput, AdminPageHeader, AdminSelect, AdminTextarea } from "../admin-ui";

const jewelleryTypes: JewelleryType[] = ["ring", "necklace", "bracelet", "earring", "watch", "brooch", "cufflinks", "shirt-studs"];
function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return <section className="adm-panel adm-editor-section"><div className="adm-panel-head"><h2>{title}</h2></div>
    <div className="adm-editor-body">{description && <p className="adm-editor-note">{description}</p>}{children}</div></section>;
}
function fieldId(value: string) { return `product-${value}`; }
function slugify(value: string) { return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

export function ProductEditor({ product, duplicate = false }: { product?: AdminProduct; duplicate?: boolean }) {
  const [draft, setDraft] = useState<AdminProduct>(() => product ? duplicate ? duplicateProductDraft(product) : structuredClone(product) : emptyProduct());
  const [dirty, setDirty] = useState(false);
  const [slugEdited, setSlugEdited] = useState(Boolean(product));
  const [feedback, setFeedback] = useState<string[] | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewVariant, setPreviewVariant] = useState("");
  function update<K extends keyof AdminProduct>(key: K, value: AdminProduct[K]) {
    setDraft(previous => ({ ...previous, [key]: value }));
    setDirty(true);
    setFeedback(null);
  }
  useEffect(() => {
    if (!dirty) return;
    function beforeUnload(event: BeforeUnloadEvent) { event.preventDefault(); }
    function onLink(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element) || !target.closest("a[href]")) return;
      if (!window.confirm("Discard your unsaved preview changes?")) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", onLink, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", onLink, true);
    };
  }, [dirty]);
  function changeCategory(category: CollectionSlug | "") {
    const jewelleryType = resolveJewelleryTypeFromHierarchy(category || undefined) ?? "";
    setDraft(previous => ({ ...previous, category, subcategory: "", jewelleryType }));
    setDirty(true); setFeedback(null);
  }
  function changeSubcategory(subcategory: string) {
    setDraft(previous => ({ ...previous, subcategory,
      jewelleryType: resolveJewelleryTypeFromHierarchy(previous.category || undefined, subcategory) ?? previous.jewelleryType }));
    setDirty(true); setFeedback(null);
  }
  function changeMedia(index: number, patch: Partial<AdminProduct["media"][number]>) {
    update("media", draft.media.map((item, i) => i === index ? { ...item, ...patch } : item));
  }
  function moveMedia(index: number, destination: number) {
    const media = [...draft.media];
    const [item] = media.splice(index, 1);
    media.splice(destination, 0, item);
    update("media", media);
  }
  function validate(event: FormEvent) {
    event.preventDefault();
    setFeedback(validateProductDraft(draft));
  }
  const attributes = PRODUCT_ATTRIBUTE_REGISTRY.filter(def => draft.jewelleryType &&
    def.applicableTypes.includes(draft.jewelleryType) && (draft.hasDiamonds || !def.key.includes("diamond") && def.key !== "center_stone_weight"));
  const incompatible = PRODUCT_ATTRIBUTE_REGISTRY.filter(def =>
    draft.jewelleryType && !def.applicableTypes.includes(draft.jewelleryType) &&
    (draft.specifications[def.key] != null && String(draft.specifications[def.key]).trim() ||
      draft.variants.some(row => Boolean(row.options[def.key])))
  );
  const input = (key: "shortDescription" | "description" | "sku" | "price" | "compareAtPrice" | "seoTitle" | "metaDescription" | "slug" | "collections", label: string, multiline = false, type = "text") =>
    <AdminFormField label={label} htmlFor={fieldId(key)}>
      {multiline ? <AdminTextarea id={fieldId(key)} rows={3} value={draft[key]} onChange={e => update(key, e.target.value)} /> :
        <AdminInput id={fieldId(key)} type={type} min={type === "number" ? 0 : undefined} step={type === "number" ? "0.01" : undefined}
          value={draft[key]} onChange={e => { if (key === "slug") setSlugEdited(true); update(key, e.target.value); }} />}
    </AdminFormField>;
  return <>
    <AdminPageHeader title={duplicate ? "Duplicate product draft" : product ? "Edit product preview" : "Add product"} description={product ? product.title : "Prepare a product draft for review."} icon="products" />
    <div className="adm-product-notice"><strong>Unsaved preview</strong><span> Changes stay in this page only. Database persistence is unavailable.</span></div>
    <form onSubmit={validate} className="adm-product-editor">
      <div className="adm-editor-main">
        <Section title="General information">
          <AdminFormField label="Product title" htmlFor="product-title"><AdminInput id="product-title" value={draft.title} onChange={e => {
            const title = e.target.value;
            setDraft(previous => ({ ...previous, title, slug: slugEdited ? previous.slug : slugify(title) }));
            setDirty(true); setFeedback(null);
          }} /></AdminFormField>
          {input("shortDescription", "Short description", true)}{input("description", "Full description", true)}
        </Section>
        <Section title="Media" description="Add asset paths or URLs. The first image is featured. Video references can be prepared here without uploading files.">
          {draft.media.map((media, index) => <div className="adm-editor-subrow" key={index}>
            <div className="adm-subrow-head"><strong>{index === 0 && media.kind === "image" ? "Featured image" : `Media ${index + 1}`}</strong>
              <div className="adm-row-actions">
                <button type="button" disabled={index === 0} onClick={() => moveMedia(index, index - 1)}>Move up</button>
                <button type="button" disabled={index === draft.media.length - 1} onClick={() => moveMedia(index, index + 1)}>Move down</button>
                {media.kind === "image" && index > 0 && <button type="button" onClick={() => moveMedia(index, 0)}>Feature</button>}
                <button type="button" onClick={() => update("media", draft.media.filter((_, i) => i !== index))}>Remove</button>
              </div>
            </div>
            <AdminFormField label="Media type" htmlFor={fieldId(`media-kind-${index}`)}><AdminSelect id={fieldId(`media-kind-${index}`)} value={media.kind} onChange={e => changeMedia(index, { kind: e.target.value as "image" | "video" })}><option value="image">Image</option><option value="video">Video</option></AdminSelect></AdminFormField>
            <AdminFormField label="Asset path or URL" htmlFor={fieldId(`media-path-${index}`)}><AdminInput id={fieldId(`media-path-${index}`)} value={media.path} onChange={e => changeMedia(index, { path: e.target.value })} /></AdminFormField>
            <AdminFormField label="Alt text" htmlFor={fieldId(`media-alt-${index}`)}><AdminInput id={fieldId(`media-alt-${index}`)} value={media.alt} onChange={e => changeMedia(index, { alt: e.target.value })} /></AdminFormField>
          </div>)}
          <button type="button" className="adm-secondary-button" onClick={() => update("media", [...draft.media, { path: "", alt: "", kind: "image" }])}>Add media reference</button>
        </Section>
        <Section title="Organization">
          <div className="adm-field-grid">
            <AdminFormField label="Main category" htmlFor="product-category"><AdminSelect id="product-category" value={draft.category} onChange={e => changeCategory(e.target.value as CollectionSlug | "")}>
              <option value="">Select category</option>{Object.entries(collectionLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </AdminSelect></AdminFormField>
            <AdminFormField label="Subcategory" htmlFor="product-subcategory"><AdminSelect id="product-subcategory" value={draft.subcategory} disabled={!draft.category} onChange={e => changeSubcategory(e.target.value)}>
              <option value="">Select subcategory</option>{draft.category && Object.entries(subcategoryCatalogCategories[draft.category]).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </AdminSelect></AdminFormField>
          </div>
          {input("collections", "Collection references (proposed)")}
          <fieldset className="adm-checkbox-group"><legend>Additional categories</legend>
            {Object.entries(collectionLabels).filter(([key]) => key !== draft.category).map(([key, label]) => <label key={key}><input type="checkbox" checked={draft.additionalCategories.includes(key as CollectionSlug)} onChange={e => update("additionalCategories", e.target.checked ? [...draft.additionalCategories, key as CollectionSlug] : draft.additionalCategories.filter(v => v !== key))} /> {label}</label>)}
          </fieldset>
        </Section>
        <Section title="Jewellery attributes">
          {incompatible.length > 0 && <p role="status" className="adm-product-notice">Values retained from the previous jewellery type: {incompatible.map(def => def.label).join(", ")}. Review them before publishing. They remain in this preview.</p>}
          <AdminFormField label="Jewellery type" htmlFor="product-type"><AdminSelect id="product-type" value={draft.jewelleryType} onChange={e => update("jewelleryType", e.target.value as JewelleryType | "")}>
            <option value="">Select type</option>{jewelleryTypes.map(type => <option key={type} value={type}>{type}</option>)}
          </AdminSelect></AdminFormField>
          <label className="adm-check-label"><input type="checkbox" checked={draft.hasDiamonds} onChange={e => update("hasDiamonds", e.target.checked)} /> Contains diamonds</label>
          <div className="adm-field-grid">{attributes.map(def => <AdminFormField key={def.key} label={`${getAttributeLabel(def, draft.jewelleryType || undefined)}${def.unit ? ` (${def.unit})` : ""}`} htmlFor={fieldId(def.key)}>
            <AdminInput id={fieldId(def.key)} value={String(draft.specifications[def.key] ?? "")} onChange={e => update("specifications", { ...draft.specifications, [def.key as ProductAttributeKey]: e.target.value })} />
          </AdminFormField>)}</div>
        </Section>
        <Section title="Variants">
          <VariantEditor key={draft.jewelleryType + ":" + draft.hasDiamonds} rows={draft.variants} onChange={rows => update("variants", rows)}
            attributes={attributes.filter(def => def.supportsVariants)} jewelleryType={draft.jewelleryType}
            prefix={draft.sku} price={draft.price} />
        </Section>
        <Section title="Search engine listing">
          {input("seoTitle", "SEO title")}{input("metaDescription", "Meta description", true)}{input("slug", "URL slug")}
          <div className="adm-search-preview"><small>Search preview</small><strong>{draft.seoTitle || draft.title || "Product title"}</strong><span>ohiraa.com/products/{draft.slug || "product-slug"}</span><p>{draft.metaDescription || "Meta description will appear here."}</p></div>
        </Section>
      </div>
      <div className="adm-editor-side">
        <Section title="Product preview">
          <button type="button" className="adm-secondary-button" onClick={() => setShowPreview(!showPreview)}>{showPreview ? "Close preview" : "View draft preview"}</button>
          {showPreview && <div className="adm-draft-preview">
            {(() => {
              const variant = previewVariant === "" ? undefined : draft.variants[Number(previewVariant)];
              const image = variant?.imagePaths?.[0] ?? draft.media.find(item => item.kind === "image")?.path;
              return <>
                {image && <Image src={image} alt={draft.media.find(item => item.path === image)?.alt || draft.title || "Product image"} width={320} height={320} unoptimized />}
                <strong>{draft.title || "Untitled product"}</strong>
                <p>{draft.shortDescription}</p>
                <span>{variant?.price || draft.price || "Price not entered"} {draft.currency}</span>
                {draft.variants.some(row => row.enabled !== false) && <label>Variant
                  <AdminSelect value={previewVariant} onChange={e => setPreviewVariant(e.target.value)}>
                    <option value="">Product default</option>
                    {draft.variants.map((row, index) => row.enabled !== false && <option key={index} value={index}>{Object.values(row.options).join(" / ") || "Default"}</option>)}
                  </AdminSelect></label>}
                <small>Preview only. This draft is not published.</small>
              </>;
            })()}
          </div>}
        </Section>
        <Section title="Publishing"><AdminFormField label="Status" htmlFor="product-status"><AdminSelect id="product-status" value={draft.status ?? ""} onChange={e => update("status", (e.target.value || null) as ProductStatus | null)}>
          <option value="">Not recorded</option><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option>
        </AdminSelect></AdminFormField><p className="adm-editor-note">Status changes are preview only.</p></Section>
        <Section title="Pricing">{input("price", "Selling price", false, "number")}{input("compareAtPrice", "Compare-at price", false, "number")}
          <AdminFormField label="Currency" htmlFor="product-currency"><AdminSelect id="product-currency" value="USD" disabled><option>USD</option></AdminSelect></AdminFormField>
          {input("sku", "SKU")}<p className="adm-editor-note">Local storefront prices are displayed in USD.</p>
        </Section>
      </div>
      <div className="adm-editor-actions">
        {dirty && <span className="adm-editor-note" role="status">Unsaved draft changes</span>}
        {feedback && <div role="status" className="adm-product-notice">{feedback.length ? feedback.join(" ") : "Draft is valid. No changes were saved."}</div>}
        <button type="submit" className="adm-button">Validate draft</button>
        <Link href="/admin/products" className="adm-secondary-button">Back to products</Link>
      </div>
    </form>
  </>;
}

