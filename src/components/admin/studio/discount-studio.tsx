"use client";
import { useState } from "react";
import { collectionLabels } from "@/lib/collection-catalogs";
import { formatUsd } from "@/lib/currency";
import type { AdminProduct } from "@/lib/admin/services/products";
import { previewDiscount, validateDiscount, type DiscountDraft } from "@/lib/admin/studio/discount-model";
import { AdminEmptyState, AdminFormField, AdminInput, AdminPageHeader, AdminSelect } from "../admin-ui";

const empty: DiscountDraft = { name:"",code:"",kind:"percent",value:"",minimum:"",start:"",end:"",scope:"all",category:"" };
export function DiscountStudio({ products }: { products: AdminProduct[] }) {
  const [draft,setDraft] = useState<DiscountDraft>(empty);
  const [saved,setSaved] = useState<DiscountDraft[]>([]);
  const [product,setProduct] = useState("");
  const [message,setMessage] = useState("");
  function patch(p: Partial<DiscountDraft>) { setDraft(old => ({ ...old,...p })); setMessage(""); }
  const item = products.find(p => p.id === product);
  const eligible = item && (draft.scope === "all" || item.category === draft.category || item.additionalCategories.some(c => c === draft.category));
  const reduction = eligible && item ? previewDiscount(draft,Number(item.price)) : null;
  function save() {
    const errors = validateDiscount(draft);
    if (saved.some(d => d.code === draft.code)) errors.push("This code already exists in the preview.");
    if (errors.length) { setMessage(errors.join(" ")); return; }
    setSaved(old => [...old,{ ...draft }]); setDraft(empty); setMessage("Draft added to this page preview only.");
  }
  return <>
    <AdminPageHeader title="Discounts" description="Prepare discount drafts and review illustrative catalog prices." icon="discount" />
    <p className="adm-product-notice">Local draft workspace · No codes are published or applied to checkout.</p>
    <section className="adm-panel"><div className="adm-panel-head"><h2>Discount draft</h2></div><div className="adm-editor-body">
      <div className="adm-field-grid">
        <AdminFormField label="Name" htmlFor="discount-name"><AdminInput id="discount-name" value={draft.name} onChange={e => patch({ name:e.target.value })} /></AdminFormField>
        <AdminFormField label="Code" htmlFor="discount-code"><AdminInput id="discount-code" value={draft.code} onChange={e => patch({ code:e.target.value.toUpperCase() })} /></AdminFormField>
        <AdminFormField label="Type" htmlFor="discount-type"><AdminSelect id="discount-type" value={draft.kind} onChange={e => patch({ kind:e.target.value as DiscountDraft["kind"] })}><option value="percent">Percentage</option><option value="fixed">Fixed USD</option></AdminSelect></AdminFormField>
        <AdminFormField label="Value" htmlFor="discount-value"><AdminInput id="discount-value" type="number" min="0" step="any" value={draft.value} onChange={e => patch({ value:e.target.value })} /></AdminFormField>
        <AdminFormField label="Minimum purchase (USD)" htmlFor="discount-min"><AdminInput id="discount-min" type="number" min="0" step="0.01" value={draft.minimum} onChange={e => patch({ minimum:e.target.value })} /></AdminFormField>
        <AdminFormField label="Eligibility" htmlFor="discount-scope"><AdminSelect id="discount-scope" value={draft.scope} onChange={e => patch({ scope:e.target.value as DiscountDraft["scope"] })}><option value="all">All products</option><option value="category">Category</option></AdminSelect></AdminFormField>
        {draft.scope === "category" && <AdminFormField label="Category" htmlFor="discount-category"><AdminSelect id="discount-category" value={draft.category} onChange={e => patch({ category:e.target.value })}><option value="">Choose category</option>{Object.entries(collectionLabels).map(([k,v]) => <option key={k} value={k}>{v}</option>)}</AdminSelect></AdminFormField>}
        <AdminFormField label="Start date" htmlFor="discount-start"><AdminInput id="discount-start" type="date" value={draft.start} onChange={e => patch({ start:e.target.value })} /></AdminFormField>
        <AdminFormField label="End date" htmlFor="discount-end"><AdminInput id="discount-end" type="date" value={draft.end} onChange={e => patch({ end:e.target.value })} /></AdminFormField>
      </div>
      <AdminFormField label="Catalog product for price preview" htmlFor="discount-product"><AdminSelect id="discount-product" value={product} onChange={e => setProduct(e.target.value)}><option value="">Choose product</option>{products.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</AdminSelect></AdminFormField>
      {item && <p>Catalog price · {formatUsd(Number(item.price))} · {reduction === null ? "Complete an eligible draft to preview" : `Illustrative reduction ${formatUsd(reduction)}`}</p>}
      <button className="adm-button" onClick={save}>Add draft preview</button>{message && <p role="status">{message}</p>}
    </div></section>
    <section className="adm-panel adm-studio-detail"><div className="adm-panel-head"><h2>Draft previews</h2></div>
      {!saved.length ? <AdminEmptyState title="No discount drafts" description="Drafts added above appear here for this page session." /> :
        <div className="adm-editor-body">{saved.map(d => <div className="adm-editor-subrow" key={d.code}><strong>{d.name} · {d.code}</strong><span>{d.value} {d.kind === "percent" ? "%" : "USD"}</span><button className="adm-secondary-button" onClick={() => { setDraft(d); setSaved(old => old.filter(x => x.code !== d.code)); setMessage("Draft loaded for editing."); }}>Edit draft</button><button className="adm-secondary-button" onClick={() => setSaved(old => old.filter(x => x.code !== d.code))}>Remove draft</button></div>)}</div>}
    </section>
  </>;
}
