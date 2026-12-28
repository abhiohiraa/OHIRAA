"use client";
import Image from "next/image";
import { useState } from "react";
import { AdminEmptyState, AdminFormField, AdminInput, AdminPageHeader, AdminPagination, AdminSelect } from "../admin-ui";
import type { LocalAsset } from "@/lib/admin/studio/media-model";

export function MediaLibrary({ assets }: { assets: LocalAsset[] }) {
  const [query,setQuery] = useState("");
  const [group,setGroup] = useState("all");
  const [type,setType] = useState("all");
  const [view,setView] = useState<"grid" | "list">("grid");
  const [page,setPage] = useState(1);
  const [selected,setSelected] = useState<string | null>(null);
  const [alts,setAlts] = useState<Record<string,string>>({});
  const [message,setMessage] = useState("");
  const filtered = assets.filter(a => (a.path.toLowerCase().includes(query.toLowerCase())) && (group === "all" || a.group === group) && (type === "all" || a.type === type));
  const pages = Math.max(1,Math.ceil(filtered.length/24));
  const current = Math.min(page,pages);
  const item = assets.find(a => a.path === selected);
  async function copy(value: string) {
    try { await navigator.clipboard.writeText(new URL(value,window.location.origin).href); setMessage("Asset URL copied."); }
    catch { setMessage("Copy unavailable. Select the asset path below."); }
  }
  return <>
    <AdminPageHeader title="Media library" description="Browse existing project images and videos." icon="media" />
    <p className="adm-product-notice"><strong>Local assets</strong> · Files are read from the project. Uploads, deletion and persistent metadata are unavailable.</p>
    <section className="adm-panel">
      <div className="adm-product-toolbar">
        <AdminInput type="search" aria-label="Search assets" placeholder="Search assets" value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} />
        <AdminSelect aria-label="Asset group" value={group} onChange={e => { setGroup(e.target.value); setPage(1); }}><option value="all">All groups</option>{[...new Set(assets.map(a => a.group))].sort().map(g => <option key={g}>{g}</option>)}</AdminSelect>
        <AdminSelect aria-label="Asset type" value={type} onChange={e => { setType(e.target.value); setPage(1); }}><option value="all">All types</option><option value="image">Images</option><option value="video">Videos</option></AdminSelect>
        <AdminSelect aria-label="View" value={view} onChange={e => setView(e.target.value as typeof view)}><option value="grid">Grid view</option><option value="list">List view</option></AdminSelect>
      </div>
      {filtered.length ? <div className={`adm-media-${view}`}>{filtered.slice((current-1)*24,current*24).map(a => <button type="button" key={a.path} onClick={() => { setSelected(a.path); setMessage(""); }} aria-pressed={selected === a.path}>
        {a.type === "image" ? <Image src={a.path} alt="" width={120} height={90} unoptimized /> : <span className="adm-media-video">Video</span>}
        <span><strong>{a.name}</strong><small>{a.group} · {Math.ceil(a.bytes/1024)} KB</small></span>
      </button>)}</div> : <AdminEmptyState title="No matching assets" description="Change the search or filters." icon="media" />}
      <div className="adm-product-footer"><span>{filtered.length} assets</span><AdminPagination page={current} total={pages} onChange={setPage} /></div>
    </section>
    {item && <section className="adm-panel adm-studio-detail"><div className="adm-panel-head"><h2>Asset details</h2><button className="adm-secondary-button" onClick={() => setSelected(null)}>Close</button></div>
      <div className="adm-editor-body">
        {item.type === "image" && <Image src={item.path} alt={alts[item.path] ?? ""} width={240} height={160} unoptimized />}
        <p>{item.path}</p><p>{item.type} · {item.bytes.toLocaleString()} bytes</p>
        <AdminFormField label="Alt text preview" htmlFor="asset-alt"><AdminInput id="asset-alt" value={alts[item.path] ?? ""} onChange={e => setAlts(old => ({ ...old,[item.path]: e.target.value }))} /></AdminFormField>
        <button className="adm-secondary-button" onClick={() => void copy(item.path)}>Copy asset URL</button>
        {message && <p role="status">{message}</p>}
      </div></section>}
  </>;
}
