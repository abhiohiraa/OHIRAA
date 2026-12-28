"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { collectionLabels } from "@/lib/collection-catalogs";
import { formatUsd } from "@/lib/currency";
import { inventorySummary, stockStatus, stockStatusLabels, type InventoryItem, type StockStatus } from "@/lib/admin/inventory/model";
import { AdminDataTable, AdminEmptyState, AdminInput, AdminPageHeader, AdminPagination, AdminSelect, AdminStatCard, AdminStatusBadge } from "../admin-ui";

export function InventoryWorkspace({ items }: { items: InventoryItem[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("name");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [review, setReview] = useState(false);
  const summary = inventorySummary(items);
  const number = (value: number | null) => value === null ? null : value.toLocaleString("en-US");
  const filtered = items.filter(i => (!search || (i.title + " " + (i.sku ?? "")).toLowerCase().includes(search.trim().toLowerCase())) &&
    (category === "all" || i.category === category) && (status === "all" || stockStatus(i) === status) &&
    (!review || selected.includes(i.id))).sort((a,b) => sort === "quantity"
      ? (a.available ?? Infinity) - (b.available ?? Infinity) || a.title.localeCompare(b.title)
      : a.title.localeCompare(b.title) * (sort === "name-desc" ? -1 : 1));
  const pages = Math.max(1,Math.ceil(filtered.length/10));
  const current = Math.min(page,pages);
  const visible = filtered.slice((current-1)*10,current*10);
  const checked = visible.length > 0 && visible.every(i => selected.includes(i.id));
  function toggle(id: string) { setSelected(old => old.includes(id) ? old.filter(x => x !== id) : [...old,id]); }
  function togglePage() { setSelected(old => checked ? old.filter(id => !visible.some(i => i.id === id)) : [...new Set([...old,...visible.map(i => i.id)])]); }
  function resetPage() { setPage(1); }
  const metrics = [
    ["Tracked items",number(summary.trackedItems)], ["Available stock",number(summary.available)],
    ["Low stock",number(summary.lowStock)], ["Out of stock",number(summary.outOfStock)],
    ["Reserved stock",number(summary.reserved)], ["Available stock value",summary.value === null ? null : formatUsd(summary.value)],
  ];
  return <>
    <AdminPageHeader title="Inventory" description="Review stock balances and sellable product references." icon="inventory" />
    <p className="adm-product-notice"><strong>Inventory not connected</strong> · Catalog references are shown below. Stock, reservations, costs and sellable SKUs are not recorded in this source.</p>
    <div className="adm-stats">{metrics.map(([label,value]) => <AdminStatCard key={label} label={label!} value={value} icon="inventory" />)}</div>
    <section className="adm-panel adm-product-panel">
      <div className="adm-panel-head"><h2>Inventory items</h2><AdminStatusBadge>Read-only catalog</AdminStatusBadge></div>
      <div className="adm-product-toolbar">
        <label className="adm-product-search"><span className="adm-sr-only">Search name or SKU</span><AdminInput type="search" placeholder="Search name or SKU" value={search} onChange={e => { setSearch(e.target.value); resetPage(); }} /></label>
        <label><span className="adm-sr-only">Category</span><AdminSelect value={category} onChange={e => { setCategory(e.target.value); resetPage(); }}><option value="all">All categories</option>{Object.entries(collectionLabels).map(([k,v]) => <option key={k} value={k}>{v}</option>)}</AdminSelect></label>
        <label><span className="adm-sr-only">Stock status</span><AdminSelect value={status} onChange={e => { setStatus(e.target.value); resetPage(); }}><option value="all">All stock statuses</option>{Object.entries(stockStatusLabels).map(([k,v]) => <option key={k} value={k}>{v}</option>)}</AdminSelect></label>
        <label><span className="adm-sr-only">Sort</span><AdminSelect value={sort} onChange={e => { setSort(e.target.value); resetPage(); }}><option value="name">Name A–Z</option><option value="name-desc">Name Z–A</option><option value="quantity">Available quantity</option></AdminSelect></label>
      </div>
      {selected.length > 0 && <div className="adm-product-selection"><span>{selected.length} selected</span><button onClick={() => { setReview(!review); resetPage(); }}>{review ? "Show all items" : "Review selection"}</button><button onClick={() => { setSelected([]); setReview(false); resetPage(); }}>Clear selection</button></div>}
      {visible.length > 0 && <label className="adm-mobile-select adm-inventory-select"><input type="checkbox" checked={checked} onChange={togglePage} /> Select page</label>}
      {visible.length ? <AdminDataTable headings={[<input key="select" type="checkbox" aria-label="Select page" checked={checked} onChange={togglePage} />,"Product","SKU / variant","Category","Available","Reserved","Stock status","Threshold","Updated","Actions"]}>
        {visible.map(i => <tr key={i.id}>
          <td><input type="checkbox" aria-label={`Select ${i.title}`} checked={selected.includes(i.id)} onChange={() => toggle(i.id)} /></td>
          <td><div className="adm-product-cell">{i.image && <Image src={i.image} alt="" width={48} height={48} />}<Link href={`/admin/products/${encodeURIComponent(i.productId)}`}>{i.title}</Link></div></td>
          <td data-label="SKU / variant">{i.sku ?? "Not recorded"}{i.variant && <small>{i.variant}</small>}</td>
          <td data-label="Category">{i.category ? collectionLabels[i.category] : "Not recorded"}</td>
          <td data-label="Available">{i.available ?? "—"}</td><td data-label="Reserved">{i.reserved ?? "—"}</td>
          <td data-label="Stock status"><AdminStatusBadge>{stockStatusLabels[stockStatus(i) as StockStatus]}</AdminStatusBadge></td>
          <td data-label="Threshold">{i.threshold ?? "—"}</td><td data-label="Updated">{i.updatedAt ? new Date(i.updatedAt).toLocaleDateString("en-US") : "Not recorded"}</td>
          <td><Link href={`/admin/products/${encodeURIComponent(i.productId)}`}>View product</Link></td>
        </tr>)}
      </AdminDataTable> : <AdminEmptyState title="No matching items" description="Adjust the filters or clear the selection." icon="inventory" />}
      <div className="adm-product-footer"><span>{filtered.length} catalog references</span><AdminPagination page={current} total={pages} onChange={setPage} /></div>
    </section>
    <section className="adm-panel adm-inventory-history"><div className="adm-panel-head"><h2>Stock movements</h2></div><AdminEmptyState title="Movement history unavailable" description="Connect an inventory data source to view recorded adjustments." icon="inventory" /></section>
  </>;
}
