"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { AdminEmptyState, AdminInput, AdminLinkButton, AdminPageHeader, AdminPagination, AdminSelect, AdminStatusBadge } from "../admin-ui";
import { AdminConfirmationDialog } from "../admin-dialog";
import { collectionProducts, collectionSlug, validateCollection, type ManagedCollection } from "@/lib/admin/collections/model";
import { countVisibleEditorialWords } from "@/lib/collection-seo/utils";
import { useCollectionWorkspace } from "./workspace";

export function CollectionList() {
  const { collections, products, seoRecords, seoSchemaReady, seoMessage, upsert, remove } = useCollectionWorkspace();
  const [seoTypeFilter, setSeoTypeFilter] = useState<"all" | "main" | "subcategory" | "curated">("all");
  const [seoSearch, setSeoSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [type, setType] = useState("all");
  const [sort, setSort] = useState("name");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [menu, setMenu] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const filtered = collections.filter(c => (!query || (c.title + " " + c.slug).toLowerCase().includes(query.toLowerCase())) &&
    (status === "all" || c.status === status) && (type === "all" || c.type === type))
    .sort((a,b) => sort === "count" ? collectionProducts(b,products).length-collectionProducts(a,products).length : a.title.localeCompare(b.title) * (sort === "desc" ? -1 : 1));
  const pages = Math.max(1,Math.ceil(filtered.length/10));
  const current = Math.min(page,pages);
  const visible = filtered.slice((current-1)*10,current*10);
  const allChecked = visible.length > 0 && visible.every(c => selected.includes(c.id));
  function select(id: string) { setSelected(old => old.includes(id) ? old.filter(x => x !== id) : [...old,id]); }
  function selectPage() { setSelected(old => allChecked ? old.filter(id => !visible.some(c => c.id === id)) : [...new Set([...old,...visible.map(c => c.id)])]); }
  function changeStatus(ids: string[], next: ManagedCollection["status"]) {
    const targets = collections.filter(c => ids.includes(c.id));
    const changes = targets.map(c => ({ ...c, status: next, visible: next === "active", updatedAt: new Date().toISOString() }));
    const errors = changes.flatMap(c => validateCollection(c,collections,products));
    if (errors.length) { setNotice(errors.join(" ")); return; }
    changes.forEach(upsert);
    setMenu(null); setSelected([]); setNotice("Status updated in this preview only.");
  }
  function duplicate(c: ManagedCollection) {
    let slug = collectionSlug(c.slug + "-copy"), n = 2;
    while (collections.some(item => item.slug === slug)) slug = collectionSlug(c.slug + "-copy-" + n++);
    upsert({ ...c, id: crypto.randomUUID(), title: c.title + " copy", slug, status: "draft", visible: false,
      sourcePath: undefined, updatedAt: new Date().toISOString(), productIds: [...c.productIds], rules: c.rules.map(r => ({ ...r })) });
    setMenu(null); setNotice("Draft duplicated in this preview.");
  }
  const visibleSeoRecords = seoRecords.filter(
    (rec) =>
      (seoTypeFilter === "all" || rec.pageType === seoTypeFilter) &&
      (!seoSearch.trim() ||
        `${rec.title} ${rec.routePath} ${rec.slug}`
          .toLowerCase()
          .includes(seoSearch.trim().toLowerCase())),
  );

  return <>
    <AdminPageHeader title="Collections" description="Organize product selections, automatic collection rules, and storefront SEO content." icon="collections"
      action={<AdminLinkButton href="/admin/collections/new">Create collection</AdminLinkButton>} />

    <section className="adm-panel" style={{ marginBottom: 20 }}>
      <div className="adm-panel-head">
        <h2>Collection Content &amp; SEO</h2>
        <AdminStatusBadge>{seoSchemaReady ? "Supabase Connected" : "Migration Needed"}</AdminStatusBadge>
      </div>
      {!seoSchemaReady && seoMessage && (
        <p className="adm-product-notice" style={{ margin: "0 16px 12px" }}>{seoMessage}</p>
      )}
      <div className="adm-product-toolbar">
        <label className="adm-product-search">
          <span className="adm-sr-only">Search collection SEO pages</span>
          <AdminInput
            type="search"
            placeholder="Search main, subcategory, or curated pages..."
            value={seoSearch}
            onChange={(e) => setSeoSearch(e.target.value)}
          />
        </label>
      </div>
      <div className="adm-seo-filter-tabs" role="tablist" aria-label="Filter by collection type">
        {(
          [
            ["all", `All (${seoRecords.length})`],
            ["main", `Main (${seoRecords.filter((r) => r.pageType === "main").length})`],
            ["subcategory", `Subcategories (${seoRecords.filter((r) => r.pageType === "subcategory").length})`],
            ["curated", `Curated (${seoRecords.filter((r) => r.pageType === "curated").length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={seoTypeFilter === key}
            className={`adm-seo-tab ${seoTypeFilter === key ? "is-active" : ""}`}
            onClick={() => setSeoTypeFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="adm-collection-list">
        {visibleSeoRecords.map((rec) => {
          const { totalWords } = countVisibleEditorialWords(rec);
          const statusText = rec.persisted
            ? rec.contentStatus === "published"
              ? "Published"
              : "Draft"
            : "Not set";
          return (
            <article className="adm-collection-row" key={rec.slug}>
              <span aria-hidden="true" />
              <div className="adm-collection-name">
                {rec.thumbnailUrl.startsWith("/assets/") ? (
                  <Image src={rec.thumbnailUrl} alt="" width={40} height={40} />
                ) : (
                  <span className="adm-collection-placeholder">C</span>
                )}
                <div>
                  <Link href={`/admin/collections/${encodeURIComponent(rec.slug)}/seo`} className="adm-text-link">
                    {rec.title}
                  </Link>
                  <small>{rec.routePath}</small>
                </div>
              </div>
              <div><small>Type</small>{rec.pageType}</div>
              <div><small>Words</small>{totalWords}</div>
              <div><small>SEO Status</small><AdminStatusBadge>{statusText}</AdminStatusBadge></div>
              <div><small>FAQs</small>{rec.faqItems.filter((f) => f.enabled).length}</div>
              <div><small>Updated</small>{rec.updatedAt ? new Date(rec.updatedAt).toLocaleDateString("en-US") : "—"}</div>
              <div className="adm-row-actions">
                <Link className="adm-secondary-button" href={`/admin/collections/${encodeURIComponent(rec.slug)}/seo`}>
                  Content &amp; SEO
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>

    <p className="adm-product-notice"><strong>Local session preview</strong> · Product selection rules below are temporary previews.</p>
    {notice && <p role="status" className="adm-product-notice">{notice}</p>}
    <section className="adm-panel">
      <div className="adm-product-toolbar">
        <label className="adm-product-search"><span className="adm-sr-only">Search collections</span><AdminInput type="search" placeholder="Search collections" value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} /></label>
        <label><span className="adm-sr-only">Status</span><AdminSelect value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}><option value="all">All statuses</option>{["draft","active","inactive"].map(s => <option key={s}>{s}</option>)}</AdminSelect></label>
        <label><span className="adm-sr-only">Type</span><AdminSelect value={type} onChange={e => { setType(e.target.value); setPage(1); }}><option value="all">All types</option><option value="manual">Manual</option><option value="automatic">Automatic</option></AdminSelect></label>
        <label><span className="adm-sr-only">Sort</span><AdminSelect value={sort} onChange={e => setSort(e.target.value)}><option value="name">Name A–Z</option><option value="desc">Name Z–A</option><option value="count">Product count</option></AdminSelect></label>
      </div>
      {selected.length > 0 && <div className="adm-product-selection"><span>{selected.length} selected</span><button onClick={() => changeStatus(selected,"active")}>Activate preview</button><button onClick={() => changeStatus(selected,"inactive")}>Deactivate preview</button><button onClick={() => setSelected([])}>Clear</button></div>}
      {visible.length > 0 && <label className="adm-collection-select"><input type="checkbox" checked={allChecked} onChange={selectPage} /> Select page</label>}
      {visible.length ? <div className="adm-collection-list">{visible.map(c => <article className="adm-collection-row" key={c.id}>
        <input type="checkbox" aria-label={`Select ${c.title}`} checked={selected.includes(c.id)} onChange={() => select(c.id)} />
        <div className="adm-collection-name">{c.thumbnail.startsWith("/assets/") ? <Image src={c.thumbnail} alt="" width={44} height={44} /> : <span className="adm-collection-placeholder">C</span>}
          <div><Link href={`/admin/collections/${c.id}`} className="adm-text-link">{c.title}</Link><small>{c.sourcePath ? "Existing route · " : ""}{c.slug}</small></div></div>
        <div><small>Type</small>{c.type}</div><div><small>Products</small>{collectionProducts(c,products).length}</div>
        <div><small>Status</small><AdminStatusBadge>{c.status}</AdminStatusBadge></div><div><small>Visibility</small>{c.visible ? "Visible" : "Hidden"}</div>
        <div><small>Updated</small>{c.updatedAt ? new Date(c.updatedAt).toLocaleDateString("en-US") : "Not recorded"}</div>
        <div className="adm-tax-menu"><button type="button" className="adm-secondary-button" aria-expanded={menu === c.id} onClick={() => setMenu(menu === c.id ? null : c.id)}>Actions</button>
          {menu === c.id && <div className="adm-tax-menu-items">
            <Link href={`/admin/collections/${c.id}`}>Edit preview</Link>
            {c.sourcePath && <Link href={c.sourcePath}>View storefront</Link>}
            <button onClick={() => duplicate(c)}>Duplicate as draft</button>
            <button onClick={() => changeStatus([c.id],c.status === "active" ? "inactive" : "active")}>{c.status === "active" ? "Unpublish preview" : "Publish preview"}</button>
            <button onClick={() => { setDeleting([c.id]); setMenu(null); }}>Delete preview</button>
          </div>}
        </div>
      </article>)}</div> : <AdminEmptyState title="No matching collections" description="Adjust your filters or create a collection preview." icon="collections" />}
      <div className="adm-product-footer"><span>{filtered.length} collections</span><AdminPagination page={current} total={pages} onChange={setPage} /></div>
    </section>
    <AdminConfirmationDialog open={deleting.length > 0} title="Delete collection preview?" onClose={() => setDeleting([])} onConfirm={() => {
      remove(deleting); setSelected(old => old.filter(id => !deleting.includes(id))); setDeleting([]); setNotice("Collection removed from preview. Products were preserved.");
    }} />
  </>;
}
