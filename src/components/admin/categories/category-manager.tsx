"use client";
import Link from "next/link";
import Image from "next/image";
import { useRef, useState, type FormEvent } from "react";
import { AdminModal } from "../admin-dialog";
import { AdminFormField, AdminInput, AdminPageHeader, AdminSelect, AdminTextarea, AdminStatusBadge, AdminEmptyState } from "../admin-ui";
import { categorySlug, canRemoveTaxonomy, taxonomyPreviewPath, validateTaxonomy, type TaxonomyEntry, type CategoryStatus } from "@/lib/admin/services/taxonomy";

export function CategoryManager({ initialEntries, subcategoriesOnly = false }: { initialEntries: TaxonomyEntry[]; subcategoriesOnly?: boolean }) {
  const [entries, setEntries] = useState(initialEntries);
  const [expanded, setExpanded] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [editor, setEditor] = useState<TaxonomyEntry | null>(null);
  const [manualSlug, setManualSlug] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [remove, setRemove] = useState<TaxonomyEntry | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const original = useRef("");
  const roots = entries.filter(e => !e.parentKey).sort((a,b) => a.order-b.order);
  const children = (key: string) => entries.filter(e => e.parentKey === key).sort((a,b) => a.order-b.order);
  const matches = (e: TaxonomyEntry) => (!search.trim() || [e.name,e.slug].some(s => s.toLowerCase().includes(search.trim().toLowerCase()))) &&
    (status === "all" || (e.status ?? "unknown") === status);
  function open(entry: TaxonomyEntry) {
    original.current = JSON.stringify(entry);
    setEditor({ ...entry, productSlugs: [...entry.productSlugs] }); setManualSlug(true); setErrors([]); setMenu(null);
  }
  function create(parentKey: string | null = null) {
    const draft: TaxonomyEntry = { key: `draft-${crypto.randomUUID()}`, slug: "", name: "", parentKey, status: "draft",
      order: parentKey ? children(parentKey).length : roots.length, description: "", image: "", seoTitle: "", metaDescription: "", sourcePath: null, productSlugs: [], filterLabels: [] };
    original.current = JSON.stringify(draft);
    setEditor(draft);
    setManualSlug(false); setErrors([]); setMenu(null);
  }
  function closeEditor() {
    if (editor && JSON.stringify(editor) !== original.current && !window.confirm("Discard unsaved preview changes?")) return;
    setEditor(null);
  }
  function patch(change: Partial<TaxonomyEntry>) {
    setEditor(previous => previous ? { ...previous, ...change } : previous);
    setErrors([]);
  }
  function apply(event: FormEvent) {
    event.preventDefault();
    if (!editor) return;
    const problems = validateTaxonomy(editor, entries);
    if (problems.length) { setErrors(problems); return; }
    setEntries(previous => [...previous.filter(e => e.key !== editor.key), editor]);
    if (editor.parentKey) setExpanded(previous => [...new Set([...previous, editor.parentKey!])]);
    setEditor(null); setMessage("Preview updated in this session. No storefront or database changes were made.");
  }
  function duplicate(entry: TaxonomyEntry) {
    let slug = `${entry.slug}-copy`, suffix = 2;
    while (entries.some(e => e.parentKey === entry.parentKey && e.slug === slug)) slug = `${entry.slug}-copy-${suffix++}`;
    open({ ...entry, key: `draft-${crypto.randomUUID()}`, slug, name: `${entry.name} copy`, status: "draft", sourcePath: null, productSlugs: [] });
  }
  function changeStatus(entry: TaxonomyEntry, next: CategoryStatus) {
    setEntries(previous => previous.map(e => e.key === entry.key ? { ...e, status: next } : e));
    setMenu(null); setMessage("Status updated in preview only.");
  }
  function row(entry: TaxonomyEntry, depth: number) {
    const sub = children(entry.key);
    const isOpen = expanded.includes(entry.key) || Boolean(search.trim());
    return <div className={depth ? "adm-tax-row adm-tax-child" : "adm-tax-row"} key={entry.key}>
      <div className="adm-tax-name">
        {!depth && <button type="button" className="adm-tax-expand" aria-label={`${isOpen ? "Collapse" : "Expand"} ${entry.name}`} aria-expanded={isOpen} onClick={() => setExpanded(old => old.includes(entry.key) ? old.filter(k => k !== entry.key) : [...old, entry.key])}>{isOpen ? "−" : "+"}</button>}
        <span className="adm-tax-thumb">{entry.image.startsWith("/assets/") ? <Image src={entry.image} alt="" width={38} height={38} /> : depth ? "S" : "C"}</span>
        <div><button type="button" className="adm-tax-title" onClick={() => open(entry)}>{entry.name}</button><small>{entry.slug}</small></div>
      </div>
      <span className="adm-tax-meta">{depth ? "—" : `${sub.length} subcategories`}</span>
      <span className="adm-tax-meta">{entry.productSlugs.length} products</span>
      <AdminStatusBadge>{entry.status ?? "Not recorded"}</AdminStatusBadge>
      <span className="adm-tax-meta">Updated · Not recorded</span>
      <div className="adm-tax-menu">
        <button type="button" className="adm-secondary-button" aria-expanded={menu === entry.key} onClick={() => setMenu(menu === entry.key ? null : entry.key)}>Actions</button>
        {menu === entry.key && <div className="adm-tax-menu-items">
          {entry.sourcePath && <Link href={entry.sourcePath}>View storefront</Link>}
          <button onClick={() => open(entry)}>Edit preview</button>
          {!depth && <button onClick={() => create(entry.key)}>Add subcategory</button>}
          <button onClick={() => duplicate(entry)}>Duplicate as draft</button>
          <button onClick={() => changeStatus(entry, entry.status === "active" ? "inactive" : "active")}>{entry.status === "active" ? "Deactivate preview" : "Activate preview"}</button>
          <button disabled={!canRemoveTaxonomy(entry, entries)} title={canRemoveTaxonomy(entry, entries) ? undefined : "Storefront entries and entries with relationships cannot be deleted"} onClick={() => { setRemove(entry); setMenu(null); }}>Delete preview</button>
        </div>}
      </div>
    </div>;
  }
  const visibleRoots = roots.filter(root => subcategoriesOnly ? children(root.key).some(matches) : matches(root) || children(root.key).some(matches));
  return <>
    <AdminPageHeader title={subcategoriesOnly ? "Subcategories" : "Categories"} description="Manage the storefront category hierarchy and prepare changes." icon="folder"
      action={subcategoriesOnly ? <Link className="adm-button" href="/admin/categories">View categories</Link> : <button className="adm-button" type="button" onClick={() => create()}>+ Add category</button>} />
    <div className="adm-product-notice"><strong>Local taxonomy preview</strong> · Changes are temporary and do not update the storefront or database. Existing route entries cannot be deleted.</div>
    {message && <p role="status" className="adm-product-notice">{message}</p>}
    <section className="adm-panel">
      <div className="adm-product-toolbar">
        <label className="adm-product-search"><span className="adm-sr-only">Search categories</span><AdminInput type="search" placeholder="Search categories or slugs" value={search} onChange={e => setSearch(e.target.value)} /></label>
        <label><span className="adm-sr-only">Category status</span><AdminSelect value={status} onChange={e => setStatus(e.target.value)}>
          <option value="all">All statuses</option><option value="unknown">Not recorded</option><option value="active">Active</option><option value="draft">Draft</option><option value="inactive">Inactive</option>
        </AdminSelect></label>
      </div>
      {visibleRoots.length ? <div className="adm-tax-list">{visibleRoots.map(root => <div key={root.key}>
        {!subcategoriesOnly && row(root, 0)}
        {subcategoriesOnly && <div className="adm-tax-group-title"><strong>{root.name}</strong><button className="adm-secondary-button" onClick={() => create(root.key)}>Add subcategory</button></div>}
        {(subcategoriesOnly || expanded.includes(root.key) || search.trim() || status !== "all") && children(root.key).filter(e =>
          (status === "all" || (e.status ?? "unknown") === status) && (!search.trim() || matches(e) || matches(root))
        ).map(e => row(e, 1))}
      </div>)}</div> : <AdminEmptyState title="No matching categories" description="Adjust the search or status filter." icon="folder" />}
    </section>
    <AdminModal open={Boolean(editor)} onClose={closeEditor} title={editor?.parentKey ? "Subcategory preview" : "Category preview"} drawer>
      {editor && <form className="adm-tax-form" onSubmit={apply}>
        <p className="adm-editor-note">Changes apply to this preview until you leave the page.</p>
        <AdminFormField label="Name" htmlFor="tax-name"><AdminInput id="tax-name" value={editor.name} onChange={e => patch({ name: e.target.value, ...(!manualSlug ? { slug: categorySlug(e.target.value) } : {}) })} /></AdminFormField>
        {editor.parentKey && <AdminFormField label="Parent category" htmlFor="tax-parent"><AdminSelect id="tax-parent" value={editor.parentKey} disabled={Boolean(editor.sourcePath)} onChange={e => patch({ parentKey: e.target.value })}>{roots.map(root => <option key={root.key} value={root.key}>{root.name}</option>)}</AdminSelect></AdminFormField>}
        <AdminFormField label="Description" htmlFor="tax-description"><AdminTextarea id="tax-description" rows={3} value={editor.description} onChange={e => patch({ description: e.target.value })} /></AdminFormField>
        <AdminFormField label="Image reference" htmlFor="tax-image"><AdminInput id="tax-image" value={editor.image} placeholder="Asset path or URL" onChange={e => patch({ image: e.target.value })} /></AdminFormField>
        <AdminFormField label="Status" htmlFor="tax-status"><AdminSelect id="tax-status" value={editor.status ?? ""} onChange={e => patch({ status: (e.target.value || null) as CategoryStatus })}>
          <option value="">Not recorded</option><option value="active">Active</option><option value="draft">Draft</option><option value="inactive">Inactive</option>
        </AdminSelect></AdminFormField>
        <AdminFormField label="Display order" htmlFor="tax-order"><AdminInput id="tax-order" type="number" min="0" step="1" value={editor.order} onChange={e => patch({ order: Number(e.target.value) })} /></AdminFormField>
        <AdminFormField label="URL slug" htmlFor="tax-slug"><AdminInput id="tax-slug" value={editor.slug} disabled={Boolean(editor.sourcePath)} onChange={e => { setManualSlug(true); patch({ slug: e.target.value }); }} /></AdminFormField>
        <p className="adm-editor-note">URL preview {taxonomyPreviewPath(editor, entries) ?? "Select a parent"}. {editor.sourcePath && "Existing storefront URLs are retained."}</p>
        <AdminFormField label="SEO title" htmlFor="tax-seo"><AdminInput id="tax-seo" value={editor.seoTitle} onChange={e => patch({ seoTitle: e.target.value })} /></AdminFormField>
        <AdminFormField label="Meta description" htmlFor="tax-meta"><AdminTextarea id="tax-meta" rows={3} value={editor.metaDescription} onChange={e => patch({ metaDescription: e.target.value })} /></AdminFormField>
        <div className="adm-search-preview"><small>Search preview</small><strong>{editor.seoTitle || editor.name || "Category name"}</strong><span>ohiraa.com{taxonomyPreviewPath(editor, entries) ?? ""}</span><p>{editor.metaDescription || "No meta description"}</p></div>
        <p className="adm-editor-note">{editor.productSlugs.length} associated products.</p>
        {editor.filterLabels.length > 0 && <p className="adm-editor-note">Existing filter configuration · {editor.filterLabels.join(", ")}</p>}
        <p className="adm-editor-note">Storefront settings, redirects and filter assignments require future integration.</p>
        {errors.length > 0 && <div role="alert">{errors.join(" ")}</div>}
        <button className="adm-button" type="submit">Apply to preview</button>
      </form>}
    </AdminModal>
    <AdminModal open={Boolean(remove)} onClose={() => setRemove(null)} title="Delete preview draft">
      <p>Remove this temporary draft?</p><div className="adm-dialog-actions">
        <button className="adm-secondary-button" onClick={() => setRemove(null)}>Cancel</button>
        <button className="adm-button" onClick={() => {
          if (remove && canRemoveTaxonomy(remove, entries)) { setEntries(old => old.filter(e => e.key !== remove.key)); setMessage("Temporary draft removed."); }
          setRemove(null);
        }}>Delete draft</button>
      </div>
    </AdminModal>
  </>;
}

