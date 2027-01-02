"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { AdminModal } from "../admin-dialog";
import { AdminInput, AdminSelect } from "../admin-ui";
import { formatUsd } from "@/lib/currency";
import type { AdminProduct } from "@/lib/admin/services/products";

type PickerProduct = { id:string; slug:string; title:string; sku:string; status:string; published:boolean; price:number; image:string; categoryId:string | null };
type Category = { id:string; slug:string; name:string };
type Subcategory = { id:string; category_id:string; slug:string; name:string };
type Collection = { id:string; slug:string; title:string };

export function ProductPicker({ open, onClose, selected, single, onApply }: {
  open:boolean; onClose:() => void; products?:AdminProduct[]; selected:string[]; single:boolean; onApply:(ids:string[]) => void;
}) {
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState("all");
  const [subcategory,setSubcategory] = useState("all");
  const [collection,setCollection] = useState("all");
  const [status,setStatus] = useState("all");
  const [ids,setIds] = useState(selected);
  const [results,setResults] = useState<PickerProduct[]>([]);
  const [categories,setCategories] = useState<Category[]>([]);
  const [subcategories,setSubcategories] = useState<Subcategory[]>([]);
  const [collections,setCollections] = useState<Collection[]>([]);
  const [page,setPage] = useState(0);
  const [total,setTotal] = useState(0);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");
  useEffect(() => {
    if (!open) return;
    let alive = true;
    fetch("/api/admin/blog/products?categories=1").then(r => r.json()).then(data => { if (alive) { setCategories(data.categories ?? []); setSubcategories(data.subcategories ?? []); setCollections(data.collections ?? []); } }).catch(() => { if (alive) setError("Could not load product filters."); });
    return () => { alive = false; };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(async () => {
      setLoading(true); setError("");
      try {
        const params = new URLSearchParams({ q:query,category,subcategory,collection,page:String(page) });
        const response = await fetch(`/api/admin/blog/products?${params}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not search products.");
        setResults(old => page ? [...old,...data.products] : data.products); setTotal(data.total ?? 0);
      } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not search products."); }
      finally { setLoading(false); }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [open,query,category,subcategory,collection,page]);
  const shown = status === "all" ? results : results.filter(p => status === "published" ? p.published : !p.published);
  return <AdminModal open={open} onClose={onClose} title="Select catalog products" drawer>
    <div className="adm-editor-body">
      <AdminInput type="search" aria-label="Search products by name or SKU" placeholder="Search product name or SKU" value={query} onChange={e => { setQuery(e.target.value); setPage(0); }} />
      <div className="adm-field-grid"><AdminSelect aria-label="Product category" value={category} onChange={e => { setCategory(e.target.value); setSubcategory("all"); setPage(0); }}><option value="all">All categories</option>{categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}</AdminSelect>
        <AdminSelect aria-label="Product subcategory" value={subcategory} onChange={e => { setSubcategory(e.target.value); setPage(0); }}><option value="all">All subcategories</option>{subcategories.filter(s => category === "all" || categories.find(c => c.slug === category)?.id === s.category_id).map(s => <option key={s.id} value={s.slug}>{s.name}</option>)}</AdminSelect>
        <AdminSelect aria-label="Product collection" value={collection} onChange={e => { setCollection(e.target.value); setPage(0); }}><option value="all">All collections</option>{collections.map(c => <option key={c.id} value={c.slug}>{c.title}</option>)}</AdminSelect>
        <AdminSelect aria-label="Product status" value={status} onChange={e => setStatus(e.target.value)}><option value="all">All statuses</option><option value="published">Published and available</option><option value="unavailable">Draft or unpublished</option></AdminSelect></div>
      <div className="adm-blog-picker-list">{shown.map(p => <label key={p.id} className="adm-collection-product">
        <input type={single ? "radio" : "checkbox"} name="blog-product-picker" checked={ids.includes(p.id)} onChange={() => setIds(old => single ? [p.id] : old.includes(p.id) ? old.filter(id => id !== p.id) : [...old,p.id])} />
        {p.image ? <Image src={p.image} alt="" width={48} height={48} unoptimized /> : <span className="adm-blog-no-thumb" aria-hidden="true">OH</span>}
        <span><strong>{p.title}</strong><small>{p.sku || "SKU unavailable"} · {categories.find(c => c.id === p.categoryId)?.name || "Uncategorized"} · {p.status} · {formatUsd(p.price)}{p.published ? " · Storefront ready" : " · Unavailable to publish"}</small></span>
      </label>)}</div>
      {error && <p role="alert">{error}</p>}{!loading && !shown.length && <p>No matching products.</p>}{loading && <p role="status">Searching products…</p>}
      {results.length < total && <button type="button" className="adm-secondary-button" disabled={loading} onClick={() => setPage(value => value+1)}>Load more products</button>}
      <p>{ids.length} selected · {total} results</p>
      <div className="adm-row-actions adm-blog-picker-actions"><button type="button" className="adm-button" onClick={() => onApply(ids)}>Use selection</button><button type="button" className="adm-secondary-button" onClick={onClose}>Cancel</button></div>
    </div>
  </AdminModal>;
}
