"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminEmptyState, AdminInput, AdminLinkButton, AdminPageHeader, AdminPagination, AdminSelect, AdminStatusBadge } from "../admin-ui";
import type { AttributeWorkspace, ManagedAttribute } from "@/lib/admin/attributes/model";

export function AttributeList({ workspace }: { workspace: AttributeWorkspace }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [kind, setKind] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("order");
  const [page, setPage] = useState(1);
  const names = Object.fromEntries(workspace.categories.map(c => [c.key, c.label]));
  const filtered = useMemo(() => workspace.attributes.filter(a =>
    (!query || `${a.label} ${a.key}`.toLowerCase().includes(query.toLowerCase())) &&
    (category === "all" || a.assignments.some(s => s.category === category)) &&
    (kind === "all" || a.kind === kind) && (status === "all" || a.active === (status === "active"))
  ).sort((a,b) => sort === "name" ? a.label.localeCompare(b.label) : sort === "type" ? a.kind.localeCompare(b.kind) : a.order-b.order),
  [workspace.attributes, query, category, kind, status, sort]);
  const pages = Math.max(1, Math.ceil(filtered.length / 10));
  function change(setter: (v: string) => void, value: string) { setter(value); setPage(1); }
  function summary(a: ManagedAttribute) {
    return [...new Set(a.assignments.map(s => names[s.category]))].join(", ") || "Unassigned";
  }
  return <>
    <AdminPageHeader title="Attributes" description="Review jewellery attributes and their category assignments." icon="attributes"
      action={<AdminLinkButton href="/admin/attributes/new">Add attribute</AdminLinkButton>} />
    <p className="adm-product-notice"><strong>Local configuration preview</strong> · Values come from the storefront registry and filter configuration. Changes cannot be published.</p>
    <section className="adm-panel">
      <div className="adm-product-toolbar">
        <label><span className="adm-sr-only">Search attributes</span><AdminInput type="search" placeholder="Search name or key" value={query} onChange={e => change(setQuery,e.target.value)} /></label>
        <label><span className="adm-sr-only">Category</span><AdminSelect value={category} onChange={e => change(setCategory,e.target.value)}><option value="all">All categories</option>{workspace.categories.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}</AdminSelect></label>
        <label><span className="adm-sr-only">Attribute type</span><AdminSelect value={kind} onChange={e => change(setKind,e.target.value)}><option value="all">All types</option>{["single","multiple","text","number","measurement","boolean"].map(k => <option key={k}>{k}</option>)}</AdminSelect></label>
        <label><span className="adm-sr-only">Status</span><AdminSelect value={status} onChange={e => change(setStatus,e.target.value)}><option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></AdminSelect></label>
        <label><span className="adm-sr-only">Sort</span><AdminSelect value={sort} onChange={e => change(setSort,e.target.value)}><option value="order">Display order</option><option value="name">Name A–Z</option><option value="type">Type</option></AdminSelect></label>
      </div>
      {filtered.length ? <div className="adm-attribute-list">{filtered.slice((page-1)*10,page*10).map(a => <article className="adm-attribute-row" key={a.key}>
        <div><Link className="adm-text-link" href={`/admin/attributes/${encodeURIComponent(a.key)}`}>{a.label}</Link><small>{a.key}</small></div>
        <div><small>Type</small>{a.kind}</div><div><small>Values</small>{a.values.length}</div>
        <div><small>Categories</small>{summary(a)}</div>
        <div><small>Storefront filter</small>{a.assignments.some(s => s.filterEnabled) ? "Enabled" : "Off"}</div>
        <div><small>Product details</small>{a.detailVisible ? "Visible" : "Hidden"}</div>
        <div><AdminStatusBadge>{a.active ? "In registry" : "Inactive"}</AdminStatusBadge><small>Updated: not recorded</small></div>
        <div className="adm-row-actions"><Link href={`/admin/attributes/${encodeURIComponent(a.key)}`}>Edit preview</Link><Link href={`/admin/attributes/new?copy=${encodeURIComponent(a.key)}`}>Duplicate</Link></div>
      </article>)}</div> : <AdminEmptyState title="No matching attributes" description="Adjust the search or filters." icon="search" />}
      <div className="adm-product-footer"><span>{filtered.length} attributes</span><AdminPagination page={page} total={pages} onChange={setPage} /></div>
    </section>
  </>;
}

