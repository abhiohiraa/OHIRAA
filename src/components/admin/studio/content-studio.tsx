"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { AdminEmptyState, AdminFormField, AdminInput, AdminPageHeader, AdminSelect, AdminTextarea } from "../admin-ui";
import { studioKey, studioSlug, type StudioRecord } from "@/lib/admin/studio/model";

type Mode = "content" | "homepage" | "lookbook" | "blog" | "policies" | "seo";
export function ContentStudio({ initial, mode, images }: { initial: StudioRecord[]; mode: Mode; images: string[] }) {
  const [records, setRecords] = useState(initial);
  const [selected, setSelected] = useState("");
  const [draft, setDraft] = useState<StudioRecord | null>(null);
  const [baseline, setBaseline] = useState("");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [kind, setKind] = useState("all");
  const dirty = draft !== null && JSON.stringify(draft) !== baseline;
  useEffect(() => {
    if (!dirty) return;
    function warn(e: BeforeUnloadEvent) { e.preventDefault(); e.returnValue = ""; }
    window.addEventListener("beforeunload",warn);
    return () => window.removeEventListener("beforeunload",warn);
  }, [dirty]);
  const scoped = records.filter(r => mode === "content" ? !["category","subcategory","product"].includes(r.kind) : mode === "seo" ? r.kind !== "homepage" : r.kind === mode);
  const visible = scoped.filter(r => (kind === "all" || r.kind === kind) && (r.title + " " + r.path).toLowerCase().includes(query.toLowerCase()));
  function open(record: StudioRecord) {
    if (dirty && !window.confirm("Discard unsaved preview changes?")) return;
    setSelected(studioKey(record)); setDraft({ ...record }); setBaseline(JSON.stringify(record)); setNotice(""); setError("");
  }
  function create() {
    if (dirty && !window.confirm("Discard unsaved preview changes?")) return;
    const record: StudioRecord = { id: crypto.randomUUID(), kind: "blog", title: "", summary: "", body: "", path: "", image: "", seoTitle: "", metaDescription: "" };
    setSelected(studioKey(record)); setDraft(record); setBaseline(""); setNotice(""); setError("");
  }
  function patch(change: Partial<StudioRecord>) { setDraft(old => old ? { ...old, ...change } : old); setNotice(""); setError(""); }
  function save() {
    if (!draft) return;
    if (!draft.title.trim()) { setError("Enter a title."); return; }
    if (records.some(r => studioKey(r) !== selected && r.path === draft.path && draft.path !== "/")) { setError("This path is already referenced."); return; }
    setRecords(old => [...old.filter(r => studioKey(r) !== selected),draft]);
    setBaseline(JSON.stringify(draft)); setNotice("Saved to this page preview only. Storefront content is unchanged."); setError("");
  }
  const title = { content: "Website content", homepage: "Homepage", lookbook: "Lookbook", blog: "Blog", policies: "Policies", seo: "SEO & URLs" }[mode];
  return <>
    <AdminPageHeader title={title} description={mode === "seo" ? "Review metadata across existing storefront routes." : "Review existing storefront content and prepare local edits."} icon={mode === "seo" ? "link" : "content"}
      action={mode === "blog" ? <button className="adm-button" onClick={create}>Create draft preview</button> : undefined} />
    <p className="adm-product-notice"><strong>Local preview</strong> · Changes last only on this page. Publishing is unavailable.</p>
    {mode === "content" && <div className="adm-studio-links">{[["Homepage","homepage"],["Lookbook","lookbook"],["Blog","blog"],["Policies","policies"],["Navigation","navigation"]].map(([label,path]) => <Link className="adm-secondary-button" key={path} href={`/admin/${path}`}>{label}</Link>)}</div>}
    <div className="adm-studio-grid">
      <section className="adm-panel"><div className="adm-panel-head"><h2>Existing records</h2></div><div className="adm-editor-body">
        <AdminFormField label="Search" htmlFor="studio-search"><AdminInput id="studio-search" type="search" value={query} onChange={e => setQuery(e.target.value)} /></AdminFormField>
        {(mode === "content" || mode === "seo") && <AdminFormField label="Type" htmlFor="studio-kind"><AdminSelect id="studio-kind" value={kind} onChange={e => setKind(e.target.value)}><option value="all">All types</option>{[...new Set(scoped.map(r => r.kind))].map(k => <option key={k}>{k}</option>)}</AdminSelect></AdminFormField>}
        <div className="adm-studio-records">{visible.map(r => <button type="button" key={studioKey(r)} aria-pressed={selected === studioKey(r)} onClick={() => open(r)}><strong>{r.title || "Untitled draft"}</strong><small>{r.kind} · {r.path || "Draft"}</small></button>)}</div>
        {!visible.length && <p>No matching records.</p>}
      </div></section>
      <section className="adm-panel"><div className="adm-panel-head"><h2>{draft ? "Edit preview" : "Record details"}</h2></div>
        {!draft ? <AdminEmptyState title="Select a record" description="Choose an existing record to review its fields." /> : <div className="adm-editor-body">
          {mode !== "seo" && <>
            <AdminFormField label="Title" htmlFor="studio-title"><AdminInput id="studio-title" value={draft.title} onChange={e => patch({ title: e.target.value, ...(!initial.some(r => studioKey(r) === selected) && draft.kind === "blog" ? { path: `/journal/${studioSlug(e.target.value)}` } : {}) })} /></AdminFormField>
            <AdminFormField label="Summary" htmlFor="studio-summary"><AdminTextarea id="studio-summary" rows={3} value={draft.summary} onChange={e => patch({ summary: e.target.value })} /></AdminFormField>
            {(draft.kind === "blog" || draft.kind === "lookbook") && <AdminFormField label={draft.kind === "blog" ? "Introduction" : "Story stanzas"} htmlFor="studio-body"><AdminTextarea id="studio-body" rows={8} value={draft.body} onChange={e => patch({ body: e.target.value })} /></AdminFormField>}
            {draft.kind === "policies" && <p className="adm-editor-note">Policy text is preserved. Review the existing document before proposing changes.</p>}
            {["homepage","blog","lookbook","pages"].includes(draft.kind) && <AdminFormField label="Image reference" htmlFor="studio-image">
              <AdminSelect id="studio-image" value={draft.image} onChange={e => patch({ image:e.target.value })}>
                <option value="">No image</option>{images.map(path => <option key={path} value={path}>{path}</option>)}
              </AdminSelect>
              {draft.image && <Image src={draft.image} alt="" width={160} height={100} unoptimized />}
            </AdminFormField>}
          </>}
          <AdminFormField label={`SEO title · ${draft.seoTitle.length} characters`} htmlFor="studio-seo"><AdminInput id="studio-seo" value={draft.seoTitle} onChange={e => patch({ seoTitle: e.target.value })} /></AdminFormField>
          <AdminFormField label={`Meta description · ${draft.metaDescription.length} characters`} htmlFor="studio-meta"><AdminTextarea id="studio-meta" value={draft.metaDescription} onChange={e => patch({ metaDescription: e.target.value })} /></AdminFormField>
          <p className="adm-editor-note">Path · {draft.path || "Not recorded"}</p>
          <div className="adm-search-preview"><strong>{draft.seoTitle || draft.title}</strong><span>{draft.path}</span><span>{draft.metaDescription || draft.summary}</span></div>
          {initial.some(r => studioKey(r) === selected) && <Link className="adm-text-link" href={draft.path}>View existing page</Link>}
          {error && <p role="alert">{error}</p>}{notice && <p role="status">{notice}</p>}
          <button className="adm-button" type="button" onClick={save}>Save page preview</button>
        </div>}
      </section>
    </div>
  </>;
}
