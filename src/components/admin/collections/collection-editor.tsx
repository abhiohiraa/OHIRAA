"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { AdminFormField, AdminInput, AdminPageHeader, AdminSelect, AdminTextarea } from "../admin-ui";
import { AdminConfirmationDialog } from "../admin-dialog";
import { collectionProducts, collectionSlug, emptyCollection, operatorLabels, operatorsFor, ruleFields, validateCollection,
  type CollectionRule, type ManagedCollection, type RuleField, type RuleOperator } from "@/lib/admin/collections/model";
import { collectionLabels } from "@/lib/collection-catalogs";
import { subcategoryCatalogCategories } from "@/lib/subcategory-routes";
import { formatUsd } from "@/lib/currency";
import { useCollectionWorkspace } from "./workspace";

export function CollectionEditor({ id }: { id?: string }) {
  const { collections, products, upsert } = useCollectionWorkspace();
  const initial = collections.find(c => c.id === id);
  const [draft, setDraft] = useState(() => initial ? structuredClone(initial) : emptyCollection(crypto.randomUUID()));
  const [manualSlug, setManualSlug] = useState(Boolean(initial));
  const [baseline, setBaseline] = useState(() => JSON.stringify(draft));
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [confirmType, setConfirmType] = useState<ManagedCollection["type"] | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [subcategory, setSubcategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [limit, setLimit] = useState(10);
  const dirty = JSON.stringify(draft) !== baseline;
  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) { event.preventDefault(); event.returnValue = ""; }
    window.addEventListener("beforeunload",warn);
    return () => window.removeEventListener("beforeunload",warn);
  }, [dirty]);
  function patch(change: Partial<ManagedCollection>) { setDraft(old => ({ ...old, ...change })); setNotice(""); setErrors([]); }
  function save(event: FormEvent) {
    event.preventDefault();
    const problems = validateCollection(draft,collections,products);
    setErrors(problems);
    if (problems.length) return;
    const next = { ...draft, updatedAt: new Date().toISOString() };
    upsert(next); setDraft(next); setBaseline(JSON.stringify(next));
    setNotice("Validated and saved to this session preview only. Reloading resets changes.");
  }
  function ruleChange(index: number, change: Partial<CollectionRule>) {
    patch({ rules: draft.rules.map((r,i) => i === index ? { ...r, ...change } : r) });
  }
  function move(index: number, offset: number) {
    const ids = [...draft.productIds]; const [item] = ids.splice(index,1); ids.splice(index+offset,0,item);
    patch({ productIds: ids });
  }
  const matches = products.filter(p => (!search || (p.title + " " + p.slug + " " + p.sku).toLowerCase().includes(search.toLowerCase())) &&
    (category === "all" || p.category === category) && (subcategory === "all" || p.subcategory === subcategory) &&
    (status === "all" || (p.status ?? "unknown") === status) && !draft.productIds.includes(p.id));
  const preview = collectionProducts(draft,products);
  const children = category !== "all" ? Object.entries(subcategoryCatalogCategories[category as keyof typeof subcategoryCatalogCategories]) : [];
  if (id && !initial && !notice) return <><AdminPageHeader title="Collection unavailable" description="This collection is not present in the current session." icon="collections" /><Link className="adm-secondary-button" href="/admin/collections">Back to collections</Link></>;
  return <>
    <AdminPageHeader title={id ? "Edit collection" : "Create collection"} description="Configure a manual selection or an automatic product rule." icon="collections" />
    <p className="adm-product-notice"><strong>Local session preview</strong> · Changes are temporary and do not update the storefront or database.</p>
    <form className="adm-collection-form" onSubmit={save}>
      <section className="adm-panel"><div className="adm-panel-head"><h2>General information</h2></div><div className="adm-editor-body">
        <AdminFormField label="Collection title" htmlFor="collection-title"><AdminInput id="collection-title" value={draft.title} onChange={e => patch({ title: e.target.value, ...(!manualSlug ? { slug: collectionSlug(e.target.value) } : {}) })} /></AdminFormField>
        <AdminFormField label="Description" htmlFor="collection-description"><AdminTextarea id="collection-description" rows={4} value={draft.description} onChange={e => patch({ description: e.target.value })} /></AdminFormField>
        <AdminFormField label="Collection type" htmlFor="collection-type"><AdminSelect id="collection-type" value={draft.type} onChange={e => setConfirmType(e.target.value as ManagedCollection["type"])}>
          <option value="manual">Manual</option><option value="automatic">Automatic</option>
        </AdminSelect></AdminFormField>
      </div></section>
      <section className="adm-panel"><div className="adm-panel-head"><h2>{draft.type === "manual" ? "Manual products" : "Automatic conditions"}</h2></div><div className="adm-editor-body">
        {draft.type === "manual" ? <>
          <div className="adm-field-grid">
            <AdminFormField label="Search products" htmlFor="collection-search"><AdminInput id="collection-search" type="search" value={search} onChange={e => { setSearch(e.target.value); setLimit(10); }} /></AdminFormField>
            <AdminFormField label="Category" htmlFor="product-category"><AdminSelect id="product-category" value={category} onChange={e => { setCategory(e.target.value); setSubcategory("all"); }}>
              <option value="all">All categories</option>{Object.entries(collectionLabels).map(([k,v]) => <option key={k} value={k}>{v}</option>)}</AdminSelect></AdminFormField>
            <AdminFormField label="Subcategory" htmlFor="product-subcategory"><AdminSelect id="product-subcategory" value={subcategory} onChange={e => setSubcategory(e.target.value)}><option value="all">All subcategories</option>{children.map(([k,v]) => <option key={k} value={k}>{v}</option>)}</AdminSelect></AdminFormField>
            <AdminFormField label="Product status" htmlFor="product-status"><AdminSelect id="product-status" value={status} onChange={e => setStatus(e.target.value)}><option value="all">All statuses</option><option value="unknown">Not recorded</option><option value="published">Published</option><option value="draft">Draft</option></AdminSelect></AdminFormField>
          </div>
          <div className="adm-collection-pick">{matches.slice(0,limit).map(p => <label key={p.id} className="adm-collection-product">
            <input type="checkbox" checked={selected.includes(p.id)} onChange={() => setSelected(old => old.includes(p.id) ? old.filter(x => x !== p.id) : [...old,p.id])} />
            {p.media[0] && <Image src={p.media[0].path} alt="" width={40} height={40} />}
            <span><strong>{p.title}</strong><small>{p.sku || "SKU not recorded"} · {formatUsd(Number(p.price))} · {p.status ?? "Status not recorded"}</small></span>
          </label>)}</div>
          {!matches.length && <p>No matching products.</p>}
          {limit < matches.length && <button type="button" className="adm-secondary-button" onClick={() => setLimit(n => n+10)}>Show more</button>}
          <button type="button" className="adm-secondary-button" disabled={!selected.length} onClick={() => { patch({ productIds: [...new Set([...draft.productIds,...selected])] }); setSelected([]); }}>Add selected products</button>
          <h3>Selected products</h3>
          {!draft.productIds.length && <p>No products selected.</p>}
          {draft.productIds.map((pid,i) => { const p = products.find(item => item.id === pid); return p && <div className="adm-collection-product" key={pid}>
            {p.media[0] && <Image src={p.media[0].path} alt="" width={40} height={40} />}
            <span><Link href={`/products/${p.slug}`}>{p.title}</Link><small>{formatUsd(Number(p.price))}</small></span>
            <div className="adm-row-actions"><button type="button" disabled={!i} onClick={() => move(i,-1)}>Up</button><button type="button" disabled={i === draft.productIds.length-1} onClick={() => move(i,1)}>Down</button><button type="button" onClick={() => patch({ productIds: draft.productIds.filter(x => x !== pid) })}>Remove</button></div>
          </div>; })}
        </> : <>
          <AdminFormField label="Match conditions" htmlFor="rule-match"><AdminSelect id="rule-match" value={draft.match} onChange={e => patch({ match: e.target.value as "all" | "any" })}><option value="all">All conditions (AND)</option><option value="any">Any condition (OR)</option></AdminSelect></AdminFormField>
          {draft.rules.map((r,i) => <div className="adm-editor-subrow" key={i}>
            <div className="adm-field-grid">
              <AdminFormField label="Field" htmlFor={`rule-field-${i}`}><AdminSelect id={`rule-field-${i}`} value={r.field} onChange={e => ruleChange(i,{ field: e.target.value as RuleField, operator: "equals", value: "" })}>{ruleFields.map(f => <option key={f.key} value={f.key}>{f.label}</option>)}</AdminSelect></AdminFormField>
              <AdminFormField label="Operator" htmlFor={`rule-op-${i}`}><AdminSelect id={`rule-op-${i}`} value={r.operator} onChange={e => ruleChange(i,{ operator: e.target.value as RuleOperator })}>{operatorsFor(r.field).map(op => <option key={op} value={op}>{operatorLabels[op]}</option>)}</AdminSelect></AdminFormField>
            </div>
            {!["empty","notEmpty"].includes(r.operator) && <AdminFormField label="Value" htmlFor={`rule-value-${i}`}><AdminInput id={`rule-value-${i}`} type={ruleFields.find(f => f.key === r.field)?.numeric ? "number" : "text"} step="any" value={r.value} onChange={e => ruleChange(i,{ value: e.target.value })} /></AdminFormField>}
            <button type="button" className="adm-secondary-button" onClick={() => patch({ rules: draft.rules.filter((_,n) => n !== i) })}>Remove condition</button>
          </div>)}
          <button type="button" className="adm-secondary-button" onClick={() => patch({ rules: [...draft.rules,{ field: "category", operator: "equals", value: "" }] })}>Add condition</button>
        </>}
        <AdminFormField label="Product order" htmlFor="collection-sort"><AdminSelect id="collection-sort" value={draft.sort} onChange={e => patch({ sort: e.target.value as ManagedCollection["sort"] })}>
          {draft.type === "manual" && <option value="manual">Manual order</option>}
          <option value="name-asc">Name A–Z</option><option value="name-desc">Name Z–A</option><option value="price-asc">Price low to high</option><option value="price-desc">Price high to low</option>
        </AdminSelect></AdminFormField>
        <p role="status" className="adm-editor-note">{preview.length} matching local products</p>
        {draft.type === "automatic" && <ul>{preview.slice(0,10).map(p => <li key={p.id}>{p.title}</li>)}</ul>}
      </div></section>
      <section className="adm-panel"><div className="adm-panel-head"><h2>Visual assets</h2></div><div className="adm-editor-body">
        <p className="adm-editor-note">Choose an existing catalog image reference. Uploads are unavailable.</p>
        {(["thumbnail","desktopBanner","mobileBanner"] as const).map((key,i) => <AdminFormField key={key} label={["Thumbnail","Desktop banner","Mobile banner"][i]} htmlFor={key}>
          <AdminSelect id={key} value={draft[key]} onChange={e => patch({ [key]: e.target.value })}><option value="">No image</option>
            {[...new Set([...(draft[key] ? [draft[key]] : []), ...products.flatMap(p => p.media.map(m => m.path))])].map(path => <option key={path} value={path}>{path}</option>)}</AdminSelect>
          {draft[key].startsWith("/assets/") && <Image src={draft[key]} alt={draft.alt} width={120} height={80} />}
        </AdminFormField>)}
        <AdminFormField label="Image alt text" htmlFor="collection-alt"><AdminInput id="collection-alt" value={draft.alt} onChange={e => patch({ alt: e.target.value })} /></AdminFormField>
      </div></section>
      <section className="adm-panel"><div className="adm-panel-head"><h2>SEO and publishing</h2></div><div className="adm-editor-body">
        <AdminFormField label="URL slug" htmlFor="collection-slug"><AdminInput id="collection-slug" value={draft.slug} onChange={e => { setManualSlug(true); patch({ slug: e.target.value }); }} /></AdminFormField>
        <p className="adm-editor-note">Proposed path /{draft.slug || "…"}. Existing routes remain unchanged.</p>
        <AdminFormField label={`SEO title · ${draft.seoTitle.length} characters`} htmlFor="collection-seo"><AdminInput id="collection-seo" value={draft.seoTitle} onChange={e => patch({ seoTitle: e.target.value })} /></AdminFormField>
        <AdminFormField label={`Meta description · ${draft.metaDescription.length} characters`} htmlFor="collection-meta"><AdminTextarea id="collection-meta" value={draft.metaDescription} onChange={e => patch({ metaDescription: e.target.value })} /></AdminFormField>
        <div className="adm-search-preview"><strong>{draft.seoTitle || draft.title}</strong><span>/{draft.slug}</span><span>{draft.metaDescription || draft.description}</span></div>
        <AdminFormField label="Status" htmlFor="collection-status"><AdminSelect id="collection-status" value={draft.status} onChange={e => patch({ status: e.target.value as ManagedCollection["status"], visible: false })}>
          <option value="draft">Draft</option><option value="active">Active</option><option value="inactive">Inactive</option>
        </AdminSelect></AdminFormField>
        <label className="adm-check-label"><input type="checkbox" disabled={draft.status !== "active"} checked={draft.visible} onChange={e => patch({ visible: e.target.checked })} /> Storefront visible in preview</label>
      </div></section>
      {errors.length > 0 && <p role="alert" className="adm-product-notice">{errors.join(" ")}</p>}
      {notice && <p role="status" className="adm-product-notice">{notice}</p>}
      <div className="adm-row-actions"><button className="adm-button" type="submit">Save session preview</button>
        <Link className="adm-secondary-button" href="/admin/collections" onClick={e => { if (dirty && !window.confirm("Discard unsaved preview changes?")) e.preventDefault(); }}>Cancel</Link>
        {initial?.sourcePath && <Link className="adm-secondary-button" href={initial.sourcePath}>View existing storefront</Link>}
        {initial?.slug && <Link className="adm-secondary-button" href={`/admin/collections/${encodeURIComponent(initial.slug)}/seo`}>Edit Content &amp; SEO</Link>}
      </div>
    </form>
    <AdminConfirmationDialog open={Boolean(confirmType)} title="Change collection type?" onClose={() => setConfirmType(null)} onConfirm={() => {
      if (confirmType) patch({ type: confirmType, ...(confirmType === "automatic" && draft.sort === "manual" ? { sort: "name-asc" } : {}) });
      setConfirmType(null);
    }} />
  </>;
}
