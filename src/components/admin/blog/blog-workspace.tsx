"use client";
import { useCallback, useEffect, useState } from "react";
import { AdminEmptyState, AdminFormField, AdminInput, AdminPageHeader, AdminSelect, AdminTextarea } from "../admin-ui";
import { BlogPreview } from "./blog-preview";
import { BlockFields, ImageFields } from "./block-fields";
import { blockLabels, blockTypes, blogSlug, emptyBlog, newBlock, validateBlog, type BlockType, type BlogDocument } from "@/lib/admin/blog/model";
import type { AdminProduct } from "@/lib/admin/services/products";
import type { LocalAsset } from "@/lib/admin/studio/media-model";

export function BlogWorkspace({ initial, products, assets }: { initial: BlogDocument[]; products: AdminProduct[]; assets: LocalAsset[] }) {
  const [drafts,setDrafts] = useState<Record<string,BlogDocument>>({});
  const [editing,setEditing] = useState<BlogDocument | null>(null);
  const [view,setView] = useState<"list" | "edit" | "preview">("list");
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState("all");
  const [author,setAuthor] = useState("all");
  const [status,setStatus] = useState("all");
  const [sort,setSort] = useState("title");
  const [device,setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [errors,setErrors] = useState<string[]>([]);
  const [message,setMessage] = useState("");
  const [manualSlug,setManualSlug] = useState(false);
  const [modified,setModified] = useState(false);
  const [blockType,setBlockType] = useState<BlockType>("heading");
  const [position,setPosition] = useState(0);
  const saveSession = useCallback((doc: BlogDocument) => setDrafts(old => ({ ...old,[doc.id]:structuredClone(doc) })), []);
  useEffect(() => {
    if (!editing || !modified || view === "list") return;
    const timer = window.setTimeout(() => saveSession(editing),700);
    return () => window.clearTimeout(timer);
  }, [editing,modified,view,saveSession]);
  const hasChanges = Object.keys(drafts).length > 0 || Boolean(editing);
  useEffect(() => {
    if (!hasChanges) return;
    function warn(e: BeforeUnloadEvent) { e.preventDefault(); e.returnValue = ""; }
    window.addEventListener("beforeunload",warn);
    return () => window.removeEventListener("beforeunload",warn);
  }, [hasChanges]);
  const originals = new Map(initial.map(d => [d.id,d]));
  const documents = [...initial.map(d => drafts[d.id] ?? d), ...Object.values(drafts).filter(d => !originals.has(d.id))];
  const filtered = documents.filter(d => (d.title + " " + d.slug).toLowerCase().includes(query.toLowerCase()) &&
    (category === "all" || d.category === category) && (author === "all" || d.author === author) &&
    (status === "all" || (status === "draft" ? Boolean(drafts[d.id]) : !drafts[d.id])))
    .sort((a,b) => a.title.localeCompare(b.title) * (sort === "desc" ? -1 : 1));
  function open(doc: BlogDocument) {
    setEditing(structuredClone(doc)); setModified(false); setManualSlug(true); setPosition(doc.blocks.length); setErrors([]); setMessage(""); setView("edit");
  }
  function create() {
    const doc = emptyBlog(crypto.randomUUID());
    open(doc); setManualSlug(false);
  }
  function duplicate(doc: BlogDocument) {
    let slug = doc.slug + "-copy", n = 2;
    while (documents.some(d => d.slug === slug)) slug = doc.slug + "-copy-" + n++;
    const copy = { ...structuredClone(doc),id:crypto.randomUUID(),title:doc.title + " copy",slug,
      blocks:doc.blocks.map(b => ({ ...structuredClone(b),id:crypto.randomUUID() })) };
    saveSession(copy); open(copy);
  }
  function patch(change: Partial<BlogDocument>) { setModified(true); setEditing(old => old ? { ...old,...change } : old); setErrors([]); setMessage(""); }
  function move(index: number, offset: number) {
    if (!editing) return;
    const blocks = [...editing.blocks]; const [b] = blocks.splice(index,1); blocks.splice(index+offset,0,b); patch({ blocks });
  }
  function addBlock() {
    if (!editing) return;
    const blocks = [...editing.blocks]; blocks.splice(Math.min(position,blocks.length),0,newBlock(blockType,crypto.randomUUID()));
    patch({ blocks }); setPosition(Math.min(position+1,blocks.length));
  }
  function save() {
    if (!editing) return;
    const issues = validateBlog(editing,documents,products.map(p => p.id));
    setErrors(issues);
    if (issues.length) return;
    saveSession(editing); setMessage("Draft updated in this browser session only.");
  }
  function back() {
    if (editing && modified) saveSession(editing);
    setEditing(null); setView("list"); setMessage(""); setErrors([]);
  }
  if (view === "preview" && editing) return <>
    <AdminPageHeader title="Article preview" description="Review the current draft using the journal layout." icon="content" />
    <div className="adm-studio-links"><button className="adm-secondary-button" onClick={() => setView("edit")}>Back to editor</button>
      {(["desktop","tablet","mobile"] as const).map(d => <button key={d} className="adm-secondary-button" aria-pressed={device === d} onClick={() => setDevice(d)}>{d}</button>)}
    </div>
    <div className={`adm-blog-preview adm-blog-preview-${device}`}><BlogPreview doc={editing} products={products} device={device} related={documents.filter(d => editing.relatedIds.includes(d.id))} sourceIds={initial.map(d => d.id)} /></div>
  </>;
  if (view === "edit" && editing) return <>
    <AdminPageHeader title={originals.has(editing.id) ? "Edit blog draft" : "Blog draft"} description="Arrange content blocks and review article metadata." icon="content" />
    <p className="adm-product-notice">Session draft only · Changes are held in memory and disappear on reload. Live publishing is unavailable.</p>
    <div className="adm-blog-editor">
      <div className="adm-editor-main">
        <section className="adm-panel"><div className="adm-panel-head"><h2>Article</h2></div><div className="adm-editor-body">
          <AdminFormField label="Title" htmlFor="blog-title"><AdminInput id="blog-title" value={editing.title} onChange={e => patch({ title:e.target.value,...(!manualSlug ? { slug:blogSlug(e.target.value) } : {}) })} /></AdminFormField>
          <AdminFormField label="Excerpt" htmlFor="blog-excerpt"><AdminTextarea id="blog-excerpt" value={editing.excerpt} onChange={e => patch({ excerpt:e.target.value })} /></AdminFormField>
          <h3>Featured image</h3><ImageFields id="blog-featured" image={editing.featured} assets={assets} onChange={featured => patch({ featured })} />
          <h3>Hero image</h3><ImageFields id="blog-hero" image={editing.hero} assets={assets} onChange={hero => patch({ hero })} />
        </div></section>
        <section className="adm-panel"><div className="adm-panel-head"><h2>Content blocks</h2></div><div className="adm-editor-body">
          <div className="adm-field-grid"><AdminFormField label="Block type" htmlFor="block-type"><AdminSelect id="block-type" value={blockType} onChange={e => setBlockType(e.target.value as BlockType)}>{blockTypes.map(t => <option key={t} value={t}>{blockLabels[t]}</option>)}</AdminSelect></AdminFormField>
            <AdminFormField label="Insert position" htmlFor="block-position"><AdminSelect id="block-position" value={Math.min(position,editing.blocks.length)} onChange={e => setPosition(Number(e.target.value))}>
              {Array.from({ length:editing.blocks.length+1 },(_,i) => <option key={i} value={i}>{i === 0 ? "Before first block" : `After block ${i}`}</option>)}
            </AdminSelect></AdminFormField></div>
          <button className="adm-secondary-button" onClick={addBlock}>Add block</button>
          {editing.blocks.map((b,i) => <details key={b.id} className="adm-editor-subrow">
            <summary>{i+1}. {blockLabels[b.type]} {b.heading && `· ${b.heading}`}</summary>
            <div className="adm-editor-body">
              <div className="adm-row-actions"><button disabled={!i} onClick={() => move(i,-1)}>Up</button><button disabled={i === editing.blocks.length-1} onClick={() => move(i,1)}>Down</button>
                <button onClick={() => { const blocks = [...editing.blocks]; blocks.splice(i+1,0,{ ...structuredClone(b),id:crypto.randomUUID() }); patch({ blocks }); }}>Duplicate</button>
                <button onClick={() => { if (window.confirm("Remove this block from the draft?")) patch({ blocks:editing.blocks.filter(x => x.id !== b.id) }); }}>Remove</button>
              </div>
              <BlockFields block={b} assets={assets} products={products} onChange={next => patch({ blocks:editing.blocks.map(x => x.id === b.id ? next : x) })} />
            </div>
          </details>)}
          {!editing.blocks.length && <p>No content blocks yet.</p>}
        </div></section>
      </div>
      <aside className="adm-editor-side">
        <section className="adm-panel"><div className="adm-panel-head"><h2>Publishing</h2></div><div className="adm-editor-body">
          <p>Session draft</p><button className="adm-button" onClick={save}>Validate and save draft</button>
          <button className="adm-secondary-button" onClick={() => setView("preview")}>Preview article</button>
          <button className="adm-secondary-button" onClick={back}>Back to blog list</button>
          <small>Edits autosave to memory after a short delay.</small>
          {errors.length > 0 && <p role="alert">{errors.join(" ")}</p>}{message && <p role="status">{message}</p>}
        </div></section>
        <section className="adm-panel"><div className="adm-panel-head"><h2>Organization</h2></div><div className="adm-editor-body">
          <AdminFormField label="Category" htmlFor="blog-category"><AdminInput id="blog-category" value={editing.category} onChange={e => patch({ category:e.target.value })} /></AdminFormField>
          <AdminFormField label="Author" htmlFor="blog-author"><AdminInput id="blog-author" value={editing.author} onChange={e => patch({ author:e.target.value })} /></AdminFormField>
          <AdminFormField label="Tags, comma separated" htmlFor="blog-tags"><AdminInput id="blog-tags" value={editing.tags.join(",")} onChange={e => patch({ tags:e.target.value.split(",") })} /></AdminFormField>
          <AdminFormField label="Related articles" htmlFor="blog-related"><AdminSelect id="blog-related" value="" onChange={e => { if (e.target.value) patch({ relatedIds:[...editing.relatedIds,e.target.value] }); }}>
            <option value="">Add article</option>{documents.filter(d => d.id !== editing.id && !editing.relatedIds.includes(d.id)).map(d => <option key={d.id} value={d.id}>{d.title}</option>)}
          </AdminSelect></AdminFormField>
          {editing.relatedIds.map((id,i) => <div key={id} className="adm-subrow-head"><span>{documents.find(d => d.id === id)?.title ?? id}</span>
            <button onClick={() => patch({ relatedIds:editing.relatedIds.filter(x => x !== id) })}>Remove</button>
            <button disabled={!i} onClick={() => { const ids = [...editing.relatedIds]; [ids[i-1],ids[i]] = [ids[i],ids[i-1]]; patch({ relatedIds:ids }); }}>Up</button>
          </div>)}
        </div></section>
        <section className="adm-panel"><div className="adm-panel-head"><h2>Search listing</h2></div><div className="adm-editor-body">
          <AdminFormField label="URL slug" htmlFor="blog-slug"><AdminInput id="blog-slug" value={editing.slug} onChange={e => { setManualSlug(true); patch({ slug:e.target.value }); }} /></AdminFormField>
          <AdminFormField label={`SEO title · ${editing.seoTitle.length}`} htmlFor="blog-seo"><AdminInput id="blog-seo" value={editing.seoTitle} onChange={e => patch({ seoTitle:e.target.value })} /></AdminFormField>
          <AdminFormField label={`Meta description · ${editing.metaDescription.length}`} htmlFor="blog-meta"><AdminTextarea id="blog-meta" value={editing.metaDescription} onChange={e => patch({ metaDescription:e.target.value })} /></AdminFormField>
          <div className="adm-search-preview"><strong>{editing.seoTitle || editing.title}</strong><span>/journal/{editing.slug}</span><span>{editing.metaDescription || editing.excerpt}</span></div>
        </div></section>
      </aside>
    </div>
  </>;
  return <>
    <AdminPageHeader title="Blog management" description="Manage structured journal drafts and article previews." icon="content"
      action={<button className="adm-button" onClick={create}>Create blog draft</button>} />
    <p className="adm-product-notice">Existing journal articles are source references. Editing creates a session draft without changing the live journal.</p>
    <section className="adm-panel"><div className="adm-product-toolbar">
      <AdminInput type="search" aria-label="Search blogs" placeholder="Search title" value={query} onChange={e => setQuery(e.target.value)} />
      <AdminSelect aria-label="Category" value={category} onChange={e => setCategory(e.target.value)}><option value="all">All categories</option>{[...new Set(documents.map(d => d.category).filter(Boolean))].map(c => <option key={c}>{c}</option>)}</AdminSelect>
      <AdminSelect aria-label="Author" value={author} onChange={e => setAuthor(e.target.value)}><option value="all">All authors</option>{[...new Set(documents.map(d => d.author).filter(Boolean))].map(a => <option key={a}>{a}</option>)}</AdminSelect>
      <AdminSelect aria-label="Status" value={status} onChange={e => setStatus(e.target.value)}><option value="all">All statuses</option><option value="source">Source article</option><option value="draft">Session draft</option></AdminSelect>
      <AdminSelect aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}><option value="title">Title A–Z</option><option value="desc">Title Z–A</option></AdminSelect>
    </div>
    {filtered.map(d => <article key={d.id} className="adm-blog-row"><div><strong>{d.title || "Untitled"}</strong><small>{d.category || "No category"} · {d.author || "No author"}</small><small>{drafts[d.id] ? "Session draft" : "Existing source article"} · Date not recorded</small></div>
      <div className="adm-row-actions"><button onClick={() => open(d)}>Edit draft</button><button onClick={() => { open(d); setView("preview"); }}>Preview</button>
        <button onClick={() => duplicate(d)}>Duplicate</button>
        {drafts[d.id] && <button onClick={() => { if (window.confirm("Discard this session draft?")) setDrafts(old => { const next = { ...old }; delete next[d.id]; return next; }); }}>Discard draft</button>}
      </div>
    </article>)}
    {!filtered.length && <AdminEmptyState title="No matching blogs" description="Adjust the filters or create a draft." />}
    </section>
  </>;
}
