"use client";
import Image from "next/image";
import { useState } from "react";
import { AdminModal } from "../admin-dialog";
import { AdminInput, AdminSelect } from "../admin-ui";
import { collectionLabels } from "@/lib/collection-catalogs";
import { formatUsd } from "@/lib/currency";
import type { AdminProduct } from "@/lib/admin/services/products";

export function ProductPicker({ open, onClose, products, selected, single, onApply }: {
  open: boolean; onClose: () => void; products: AdminProduct[]; selected: string[]; single: boolean; onApply: (ids: string[]) => void;
}) {
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState("all");
  const [ids,setIds] = useState(selected);
  const [limit,setLimit] = useState(12);
  const filtered = products.filter(p => (p.title + " " + p.sku).toLowerCase().includes(query.toLowerCase()) && (category === "all" || p.category === category));
  return <AdminModal open={open} onClose={onClose} title="Select catalog products" drawer>
    <div className="adm-editor-body">
      <AdminInput type="search" aria-label="Search products" placeholder="Search name or SKU" value={query} onChange={e => { setQuery(e.target.value); setLimit(12); }} />
      <AdminSelect aria-label="Product category" value={category} onChange={e => { setCategory(e.target.value); setLimit(12); }}>
        <option value="all">All categories</option>{Object.entries(collectionLabels).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
      </AdminSelect>
      <div className="adm-blog-picker-list">{filtered.slice(0,limit).map(p => <label key={p.id} className="adm-collection-product">
        <input type={single ? "radio" : "checkbox"} name="blog-product-picker" checked={ids.includes(p.id)} onChange={() => setIds(old => single ? [p.id] : old.includes(p.id) ? old.filter(id => id !== p.id) : [...old,p.id])} />
        {p.media[0] && <Image src={p.media[0].path} alt="" width={42} height={42} />}
        <span><strong>{p.title}</strong><small>{p.sku || "SKU not recorded"} · {formatUsd(Number(p.price))} · {p.status ?? "Status not recorded"}</small></span>
      </label>)}</div>
      {!filtered.length && <p>No matching products.</p>}
      {limit < filtered.length && <button className="adm-secondary-button" onClick={() => setLimit(n => n+12)}>Show more</button>}
      <p>{ids.length} selected</p>
      <div className="adm-row-actions"><button className="adm-button" onClick={() => onApply(ids)}>Use selection</button><button className="adm-secondary-button" onClick={onClose}>Cancel</button></div>
    </div>
  </AdminModal>;
}
