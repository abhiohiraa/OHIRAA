"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { collectionLabels } from "@/lib/collection-catalogs";
import { subcategoryCatalogCategories } from "@/lib/subcategory-routes";
import { formatUsd } from "@/lib/currency";
import type { AdminProduct } from "@/lib/admin/services/products";
import { AdminDataTable, AdminEmptyState, AdminInput, AdminLinkButton, AdminPageHeader, AdminPagination, AdminSelect, AdminStatusBadge } from "../admin-ui";
import { AdminIcon } from "../admin-icon";

export function ProductList({ products }: { products: AdminProduct[] }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("title");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter(p =>
      (!query || [p.title, p.slug, p.sku].some(v => v.toLowerCase().includes(query))) &&
      (status === "all" || (p.status ?? "unknown") === status) &&
      (category === "all" || p.category === category)
    ).sort((a, b) => sort === "price-asc" ? Number(a.price) - Number(b.price) :
      sort === "price-desc" ? Number(b.price) - Number(a.price) : a.title.localeCompare(b.title));
  }, [products, search, status, category, sort]);
  const pageSize = 10;
  const total = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, total);
  const visible = filtered.slice((current - 1) * pageSize, current * pageSize);
  const allChecked = visible.length > 0 && visible.every(p => selected.includes(p.id));
  function toggle(id: string) {
    setSelected(previous => previous.includes(id) ? previous.filter(v => v !== id) : [...previous, id]);
  }
  function togglePage() {
    setSelected(previous => allChecked ? previous.filter(id => !visible.some(p => p.id === id)) :
      [...new Set([...previous, ...visible.map(p => p.id)])]);
  }
  return <>
    <AdminPageHeader title="Products" description="Browse and prepare your jewellery catalog." icon="products"
      action={<AdminLinkButton href="/admin/products/new"><AdminIcon name="plus" /> Add product</AdminLinkButton>} />
    <div className="adm-product-notice"><strong>Local catalog preview</strong><span> Storefront records only. Publishing, stock and SKU data are not connected. Changes cannot be saved.</span></div>
    <section className="adm-panel adm-product-panel">
      <div className="adm-product-toolbar">
        <label className="adm-product-search"><AdminIcon name="search" /><span className="adm-sr-only">Search products</span>
          <AdminInput type="search" placeholder="Search title, slug or SKU" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </label>
        <label><span className="adm-sr-only">Filter by status</span><AdminSelect value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
          <option value="all">All statuses</option><option value="unknown">Not recorded</option>
          <option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option>
        </AdminSelect></label>
        <label><span className="adm-sr-only">Filter by category</span><AdminSelect value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}>
          <option value="all">All categories</option>{Object.entries(collectionLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </AdminSelect></label>
        <label><span className="adm-sr-only">Sort products</span><AdminSelect value={sort} onChange={e => { setSort(e.target.value); setPage(1); }}>
          <option value="title">Title A–Z</option><option value="price-asc">Price low to high</option><option value="price-desc">Price high to low</option>
        </AdminSelect></label>
      </div>
      {selected.length > 0 && <div className="adm-product-selection"><span>{selected.length} selected</span><button type="button" onClick={() => setSelected([])}>Clear selection</button><button disabled title="Persistence is unavailable">Archive selected</button></div>}
      {visible.length > 0 && <label className="adm-mobile-select"><input type="checkbox" checked={allChecked} onChange={togglePage} /> Select page</label>}
      {visible.length ? <AdminDataTable headings={[<input key="select" type="checkbox" aria-label="Select page" checked={allChecked} onChange={togglePage} />, "Product", "SKU", "Category", "Subcategory", "Price", "Inventory", "Variants", "Status", "Updated", "Actions"]}>
        {visible.map(p => <tr key={p.id}>
          <td><input type="checkbox" aria-label={`Select ${p.title}`} checked={selected.includes(p.id)} onChange={() => toggle(p.id)} /></td>
          <td><div className="adm-product-cell">{p.media[0] && <Image src={p.media[0].path} alt="" width={48} height={48} />}<Link href={`/admin/products/${encodeURIComponent(p.id)}`}>{p.title}</Link></div></td>
          <td data-label="SKU">{p.sku || "—"}</td><td data-label="Category">{p.category ? collectionLabels[p.category] : "Not recorded"}</td>
          <td data-label="Subcategory">{p.category && p.subcategory ? subcategoryCatalogCategories[p.category][p.subcategory] ?? p.subcategory : "Not recorded"}</td>
          <td data-label="Price">{formatUsd(Number(p.price))}</td><td data-label="Inventory">Not recorded</td>
          <td data-label="Variants">{p.variants.length || "Not recorded"}</td><td data-label="Status"><AdminStatusBadge>{p.status ?? "Not recorded"}</AdminStatusBadge></td>
          <td data-label="Updated">Not recorded</td>
          <td><div className="adm-row-actions"><Link href={`/admin/products/${encodeURIComponent(p.id)}`}>Edit preview</Link><Link href={`/admin/products/${encodeURIComponent(p.id)}?duplicate=1`}>Duplicate</Link><button disabled title="Persistence is unavailable">Archive</button></div></td>
        </tr>)}
      </AdminDataTable> : <AdminEmptyState title="No matching products" description="Adjust your search or filters to see more local catalog records." icon="search" />}
      <div className="adm-product-footer"><span>{filtered.length} local records</span><AdminPagination page={current} total={total} onChange={setPage} /></div>
    </section>
  </>;
}

