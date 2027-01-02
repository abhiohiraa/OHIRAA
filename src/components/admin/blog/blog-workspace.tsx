"use client";
import { useCallback, useEffect, useState } from "react";
import { AdminEmptyState, AdminFormField, AdminInput, AdminPageHeader, AdminSelect, AdminTextarea } from "../admin-ui";
import { BlogPreview } from "./blog-preview";
import { BlockFields, ImageFields } from "./block-fields";
import { blockLabels, blockTypes, blogSlug, emptyBlog, newBlock, validateBlog, type BlockType, type BlogDocument, type BlogImage } from "@/lib/admin/blog/model";
import type { AdminProduct } from "@/lib/admin/services/products";
import type { LocalAsset } from "@/lib/admin/studio/media-model";
import { RichArticleEditor } from "./rich-article-editor";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ProductPicker } from "./product-picker";

function BlogImagePicker({ image, assets, id, onChange, compact = false }: { image: BlogImage; assets: LocalAsset[]; id: string; onChange: (image: BlogImage) => void; compact?: boolean }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const libraryImages = assets.filter(asset => asset.type === "image");
  async function upload(file?: File) {
    if (!file) return;
    setUploading(true); setError("");
    try {
      const body = new FormData(); body.append("file", file);
      const response = await fetch("/api/admin/media", { method: "POST", body });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Image upload failed.");
      onChange({ ...image, src: result.path, alt: image.alt || file.name.replace(/\.[^.]+$/, "") });
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Image upload failed."); }
    finally { setUploading(false); }
  }
  return <div className={`adm-blog-image-picker${image.src ? " has-image" : ""}${compact ? " is-compact" : ""}`} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); void upload(event.dataTransfer.files[0]); }}>
    <input id={id} className="adm-blog-file-input" type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploading} onChange={event => { void upload(event.target.files?.[0]); event.target.value = ""; }} />
    {image.src ? <div className="adm-blog-image-preview"><Image src={image.src} alt={image.alt} width={92} height={72} unoptimized /><label htmlFor={id}>Change image</label><button type="button" onClick={() => onChange({ ...image, src: "", alt: "" })}>Remove</button></div> : <label htmlFor={id} className="adm-blog-image-drop"><strong>{uploading ? "Uploading…" : "+ Add image"}</strong><span>or drop an image to upload</span></label>}
    {libraryImages.length > 0 && <label className="adm-blog-library-select"><span>Choose from library</span><select aria-label="Choose an image from the library" value={image.src} onChange={event => onChange({ ...image, src: event.target.value, alt: image.alt })}><option value="">Select image</option>{libraryImages.map(asset => <option key={asset.path} value={asset.path}>{asset.name}</option>)}</select></label>}
    {error && <small role="alert">{error}</small>}
  </div>;
}

export function BlogWorkspace({ initial, products, assets, backendReady }: { initial: BlogDocument[]; products: AdminProduct[]; assets: LocalAsset[]; backendReady:boolean }) {
  const router = useRouter();
  const [drafts,setDrafts] = useState<Record<string,BlogDocument>>({});
  const [editing,setEditing] = useState<BlogDocument | null>(null);
  const [view,setView] = useState<"list" | "edit" | "preview">("list");
  const [creating,setCreating] = useState(false);
  const [seoOpen,setSeoOpen] = useState(false);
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
  const [expandedBlock,setExpandedBlock] = useState("");
  const [shopLookOpen,setShopLookOpen] = useState(false);
  const [saving,setSaving] = useState(false);
  const saveSession = useCallback((doc: BlogDocument) => setDrafts(old => ({ ...old,[doc.id]:structuredClone(doc) })), []);
  useEffect(() => {
    if (!editing || !modified || view === "list") return;
    const timer = window.setTimeout(() => saveSession(editing),700);
    return () => window.clearTimeout(timer);
  }, [editing,modified,view,saveSession]);
  const hasChanges = Boolean(editing && modified);
  useEffect(() => {
    if (!hasChanges) return;
    function warn(e: BeforeUnloadEvent) { e.preventDefault(); e.returnValue = ""; }
    window.addEventListener("beforeunload",warn);
    return () => window.removeEventListener("beforeunload",warn);
  }, [hasChanges]);
  const originals = new Map(initial.map(d => [d.id,d]));
  const documents = [...initial.map(d => drafts[d.id] ?? d), ...Object.values(drafts).filter(d => !originals.has(d.id))];
  const slugValid = Boolean(editing?.slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(editing.slug));
  const slugTaken = Boolean(editing?.slug && documents.some(doc => doc.id !== editing.id && doc.slug === editing.slug));
  const filtered = documents.filter(d => (d.title + " " + d.slug).toLowerCase().includes(query.toLowerCase()) &&
    (category === "all" || d.category === category) && (author === "all" || d.author === author) &&
    (status === "all" || (status === "source" ? !d.publicationStatus : d.publicationStatus === status)))
    .sort((a,b) => a.title.localeCompare(b.title) * (sort === "desc" ? -1 : 1));
  function open(doc: BlogDocument) {
    const copy = structuredClone(doc);
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(copy.id)) {
      copy.id = ""; copy.publicationStatus = "draft";
    }
    setEditing(copy); setCreating(false); setSeoOpen(false); setModified(false); setManualSlug(true); setPosition(copy.blocks.length); setErrors([]); setMessage(""); setView("edit");
  }
  function create() {
    const doc = { ...emptyBlog(""), author: "Pari Impex", category: "News" };
    open(doc); setCreating(true); setManualSlug(false);
  }
  function duplicate(doc: BlogDocument) {
    let slug = doc.slug + "-copy", n = 2;
    while (documents.some(d => d.slug === slug)) slug = doc.slug + "-copy-" + n++;
    const copy = { ...structuredClone(doc),id:"",publicationStatus:"draft" as const,title:doc.title + " copy",slug,
      blocks:doc.blocks.map(b => ({ ...structuredClone(b),id:crypto.randomUUID() })) };
    saveSession(copy); open(copy);
  }
  function patch(change: Partial<BlogDocument>) { setModified(true); setEditing(old => old ? { ...old,...change } : old); setErrors([]); setMessage(""); }
  function setBlogProducts(ids: string[]) {
    if (!editing) return;
    const existing = editing.blocks.find(block => block.type === "products" && block.heading === "Products in this blog");
    const blocks = editing.blocks.filter(block => block !== existing);
    if (ids.length) {
      const block = { ...newBlock("products", existing?.id || crypto.randomUUID()), heading: "Products in this blog", productIds: ids, columns: 3 as const, showPrice: true };
      const originalIndex = existing ? editing.blocks.indexOf(existing) : blocks.length;
      blocks.splice(Math.min(originalIndex, blocks.length), 0, block);
    }
    patch({ blocks });
  }
  function move(index: number, offset: number) {
    if (!editing) return;
    const blocks = [...editing.blocks]; const [b] = blocks.splice(index,1); blocks.splice(index+offset,0,b); patch({ blocks });
  }
  function addBlock() {
    if (!editing) return;
    const blocks = [...editing.blocks]; blocks.splice(Math.min(position,blocks.length),0,newBlock(blockType,crypto.randomUUID()));
    patch({ blocks }); setPosition(Math.min(position+1,blocks.length));
  }
  function addProductBlock() {
    if (!editing) return;
    const id = crypto.randomUUID();
    const blocks = [...editing.blocks]; blocks.splice(Math.min(position,blocks.length),0,newBlock("products",id));
    patch({ blocks }); setPosition(Math.min(position+1,blocks.length)); setExpandedBlock(id);
  }
  async function save(nextStatus: "draft" | "published" = "draft") {
    if (!editing) return;
    const issues = validateBlog(editing,documents.filter(doc => doc.id === editing.id || doc.slug !== editing.slug));
    setErrors(issues);
    if (issues.length) return;
    setSaving(true); setMessage("");
    try {
      const response = await fetch("/api/admin/blog", { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify({ document:editing,status:nextStatus }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to save this blog.");
      const saved = { ...result.post.document,id:result.post.id,slug:result.post.slug,title:result.post.title,publicationStatus:result.post.status,updatedAt:result.post.updated_at,publishedAt:result.post.published_at } as BlogDocument;
      setEditing(saved); setModified(false); saveSession(saved); setMessage(nextStatus === "published" ? "Blog published." : "Draft saved to Supabase.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to save this blog."); }
    finally { setSaving(false); }
  }
  function back() {
    if (editing && modified) saveSession(editing);
    setEditing(null); setCreating(false); setView("list"); setMessage(""); setErrors([]);
  }
  if (view === "preview" && editing) return <>
    <AdminPageHeader title="Article preview" description="Review the current draft using the blog layout." icon="content" />
    <div className="adm-studio-links"><button className="adm-secondary-button" onClick={() => setView("edit")}>Back to editor</button>
      {(["desktop","tablet","mobile"] as const).map(d => <button key={d} className="adm-secondary-button" aria-pressed={device === d} onClick={() => setDevice(d)}>{d}</button>)}
    </div>
    <div className={`adm-blog-preview adm-blog-preview-${device}`}><BlogPreview doc={editing} products={products} device={device} related={documents.filter(d => editing.relatedIds.includes(d.id))} sourceIds={initial.map(d => d.id)} /></div>
  </>;
  if (view === "edit" && editing && creating) return <div className="adm-blog-new-page">
    <header className="adm-blog-new-header">
      <button type="button" className="adm-blog-back" aria-label="Back to blog posts" onClick={back}>‹</button>
      <span className="adm-blog-header-icon" aria-hidden="true">✎</span><span>Blog posts</span>
    </header>
    <div className="adm-blog-new-grid">
      <main className="adm-blog-new-main">
        <h1>Add blog post</h1>
        <section className="adm-blog-new-card adm-blog-new-article">
          <AdminFormField label="Title" htmlFor="blog-title"><AdminInput id="blog-title" placeholder="e.g., Blog about your latest products or deals" value={editing.title} onChange={event => patch({ title: event.target.value, ...(!manualSlug ? { slug: blogSlug(event.target.value) } : {}) })} /></AdminFormField>
          <AdminFormField label="Content" htmlFor="blog-content"><RichArticleEditor id="blog-content" value={editing.contentHtml ?? ""} onChange={contentHtml => patch({ contentHtml })} onInsertProduct={addProductBlock} compact /></AdminFormField>
        </section>

        <section className="adm-blog-url-section">
          <div className="adm-blog-url-heading"><label htmlFor="blog-url-slug">URL slug</label><span className={slugValid && !slugTaken ? "is-available" : "is-unavailable"}>{slugTaken ? "Already in use" : slugValid ? "Available" : "Enter a valid slug"}</span></div>
          <div className="adm-blog-url-field"><span>ohiraa.com/blog/</span><AdminInput id="blog-url-slug" value={editing.slug} onChange={event => { setManualSlug(true); patch({ slug: blogSlug(event.target.value) }); }} placeholder="blog-post-slug" /></div>
        </section>

        <section className="adm-blog-new-section adm-blog-products-section">
          <div className="adm-blog-section-heading"><h2>Products</h2><button type="button" className="adm-blog-small-button" onClick={() => setShopLookOpen(true)}>{editing.blocks.some(block => block.type === "products" && block.heading === "Products in this blog") ? "Edit products" : "Select products"}</button></div>
          {editing.blocks.some(block => block.type === "products" && block.heading === "Products in this blog") ? <div className="adm-blog-new-card adm-blog-selected-products">
            {editing.blocks.find(block => block.type === "products" && block.heading === "Products in this blog")?.productIds.map(id => {
              const product = products.find(item => item.id === id);
              return <div className="adm-blog-selected-product" key={id}>
                {product?.media[0]?.path ? <Image src={product.media[0].path} alt="" width={44} height={44} unoptimized /> : <span className="adm-blog-selected-placeholder" aria-hidden="true">OH</span>}
                <span>{product?.title || `Product ${id.slice(0, 8)}`}</span>
                <button type="button" aria-label={`Remove ${product?.title || "product"}`} onClick={() => setBlogProducts(editing.blocks.find(block => block.type === "products" && block.heading === "Products in this blog")?.productIds.filter(productId => productId !== id) ?? [])}>Remove</button>
              </div>;
            })}
          </div> : <p className="adm-blog-section-hint">Select products to display a product section in this blog post.</p>}
          {shopLookOpen && <ProductPicker open onClose={() => setShopLookOpen(false)} selected={editing.blocks.find(block => block.type === "products" && block.heading === "Products in this blog")?.productIds ?? []} single={false} onApply={ids => { setBlogProducts(ids); setShopLookOpen(false); }} />}
        </section>

        <section className="adm-blog-new-section">
          <h2>Excerpt</h2>
          <AdminTextarea aria-label="Excerpt" placeholder="Add a summary of the post to appear on your home page or blog." rows={2} value={editing.excerpt} onChange={event => patch({ excerpt: event.target.value })} />
        </section>

        <section className="adm-blog-new-section">
          <div className="adm-blog-section-heading"><h2>Metafields</h2><button type="button" className="adm-blog-small-button" onClick={() => document.getElementById("blog-card-image")?.click()}>Add definition</button></div>
          <div className="adm-blog-new-card adm-blog-metafield"><span>Blog Card Image</span><BlogImagePicker id="blog-card-image" image={editing.featured} assets={assets} onChange={featured => patch({ featured })} compact /></div>
        </section>

        <section className="adm-blog-new-section">
          <div className="adm-blog-section-heading"><h2>Search engine listing</h2><button type="button" className="adm-blog-edit-icon" aria-label={seoOpen ? "Close search engine listing fields" : "Edit search engine listing"} onClick={() => setSeoOpen(value => !value)}>✎</button></div>
          <div className="adm-blog-new-card adm-blog-seo-card">
            {seoOpen ? <>
              <AdminFormField label="Page title" htmlFor="blog-seo-title"><AdminInput id="blog-seo-title" value={editing.seoTitle} onChange={event => patch({ seoTitle: event.target.value })} /></AdminFormField>
              <AdminFormField label="Meta description" htmlFor="blog-meta-description"><AdminTextarea id="blog-meta-description" rows={3} value={editing.metaDescription} onChange={event => patch({ metaDescription: event.target.value })} /></AdminFormField>
            </> : <p>Add a title and description to see how this blog post might appear in a search engine listing</p>}
          </div>
        </section>

        <div className="adm-blog-new-actions">
          {message && <span role="status">{message}</span>}{errors.length > 0 && <span role="alert">{errors.join(" ")}</span>}
          <button type="button" className="adm-secondary-button" disabled={saving} onClick={() => void save("draft")}>{saving ? "Saving…" : "Save draft"}</button>
          <button type="button" className="adm-button" disabled={saving} onClick={() => void save("published")}>{saving ? "Saving…" : "Publish"}</button>
        </div>
      </main>
      <aside className="adm-blog-new-side">
        <section className="adm-blog-side-section adm-blog-visibility">
          <h2>Visibility <span aria-hidden="true">◷</span></h2>
          <label><input type="radio" name="blog-visibility" checked={editing.publicationStatus === "published"} onChange={() => patch({ publicationStatus: "published" })} /> Visible</label>
          <label><input type="radio" name="blog-visibility" checked={editing.publicationStatus !== "published"} onChange={() => patch({ publicationStatus: "draft" })} /> Hidden</label>
        </section>
        <section className="adm-blog-side-section">
          <h2>Image</h2>
          <BlogImagePicker id="blog-hero-image" image={editing.hero} assets={assets} onChange={hero => patch({ hero })} />
        </section>
        <section className="adm-blog-side-section adm-blog-organization">
          <h2>Organization</h2>
          <AdminFormField label="Author" htmlFor="blog-author"><AdminInput id="blog-author" value={editing.author} onChange={event => patch({ author: event.target.value })} /></AdminFormField>
          <AdminFormField label="Blog" htmlFor="blog-category"><AdminSelect id="blog-category" value={editing.category || "News"} onChange={event => patch({ category: event.target.value })}>{[...new Set(["News", ...initial.map(document => document.category).filter(Boolean)])].map(name => <option key={name}>{name}</option>)}</AdminSelect></AdminFormField>
          <AdminFormField label="Tags" htmlFor="blog-tags"><AdminInput id="blog-tags" value={editing.tags.join(", ")} onChange={event => patch({ tags: event.target.value.split(",").map(tag => tag.trim()).filter(Boolean) })} /></AdminFormField>
        </section>
        <section className="adm-blog-side-section adm-blog-theme-template"><h2>Theme template <span aria-hidden="true">◉</span></h2><select aria-label="Theme template" defaultValue="Default blog post"><option>Default blog post</option></select></section>
      </aside>
    </div>
  </div>;
  if (view === "edit" && editing) return <>
    <AdminPageHeader title={originals.has(editing.id) ? "Edit blog draft" : "Blog draft"} description="Arrange content blocks and review article metadata." icon="content" />
    <div className="adm-blog-topbar"><button className="adm-secondary-button" onClick={back}>← Back to Blog</button><strong>{editing.publicationStatus === "published" ? "Published" : "Draft"}</strong><span>{modified ? "Unsaved changes" : message || "Saved"}</span><div><button className="adm-secondary-button" onClick={() => setView("preview")}>Preview</button><button className="adm-secondary-button" disabled={saving} onClick={() => void save("draft")}>Save draft</button><button className="adm-button" disabled={saving} onClick={() => void save("published")}>{saving ? "Saving…" : editing.publicationStatus === "published" ? "Update" : "Publish"}</button></div></div>
    <div className="adm-blog-editor">
      <div className="adm-editor-main">
        <section className="adm-panel"><div className="adm-panel-head"><h2>Article</h2></div><div className="adm-editor-body">
          <AdminFormField label="Title" htmlFor="blog-title"><AdminInput id="blog-title" value={editing.title} onChange={e => patch({ title:e.target.value,...(!manualSlug ? { slug:blogSlug(e.target.value) } : {}) })} /></AdminFormField>
          <RichArticleEditor value={editing.contentHtml ?? ""} onChange={contentHtml => patch({ contentHtml })} onInsertProduct={addProductBlock} />
          <AdminFormField label="Excerpt" htmlFor="blog-excerpt"><AdminTextarea id="blog-excerpt" value={editing.excerpt} onChange={e => patch({ excerpt:e.target.value })} /></AdminFormField>
          <small>{editing.excerpt.length} characters · Add a short summary for the blog listing and search previews.</small>
          <h3>Featured image</h3><ImageFields id="blog-featured" image={editing.featured} assets={assets} onChange={featured => patch({ featured })} />
          <h3>Hero image</h3><ImageFields id="blog-hero" image={editing.hero} assets={assets} onChange={hero => patch({ hero })} />
        </div></section>
        <section className="adm-panel"><div className="adm-panel-head"><h2>Content blocks</h2></div><div className="adm-editor-body">
          <div className="adm-field-grid"><AdminFormField label="Block type" htmlFor="block-type"><AdminSelect id="block-type" value={blockType} onChange={e => setBlockType(e.target.value as BlockType)}>{blockTypes.map(t => <option key={t} value={t}>{blockLabels[t]}</option>)}</AdminSelect></AdminFormField>
            <AdminFormField label="Insert position" htmlFor="block-position"><AdminSelect id="block-position" value={Math.min(position,editing.blocks.length)} onChange={e => setPosition(Number(e.target.value))}>
              {Array.from({ length:editing.blocks.length+1 },(_,i) => <option key={i} value={i}>{i === 0 ? "Before first block" : `After block ${i}`}</option>)}
            </AdminSelect></AdminFormField></div>
          <button className="adm-secondary-button" onClick={addBlock}>Add block</button>
          {editing.blocks.map((b,i) => <details key={b.id} className="adm-editor-subrow" open={expandedBlock === b.id} onToggle={event => { if ((event.currentTarget as HTMLDetailsElement).open) setExpandedBlock(b.id); }}>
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
          <p>{editing.publicationStatus === "published" ? "Published" : "Draft"}</p><button className="adm-button" disabled={saving} onClick={() => void save("draft")}>{saving ? "Saving…" : "Save draft"}</button>
          <button className="adm-secondary-button" onClick={() => setView("preview")}>Preview article</button>
          <button className="adm-secondary-button" onClick={back}>Back to blog list</button>
          <small>Changes are saved to the OHIRAA blog database.</small>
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
          <div className="adm-search-preview"><strong>{editing.seoTitle || editing.title}</strong><span>/blog/{editing.slug}</span><span>{editing.metaDescription || editing.excerpt}</span></div>
        </div></section>
        <section className="adm-panel"><div className="adm-panel-head"><h2>Shop the Look</h2></div><div className="adm-editor-body">
          <label className="adm-check-label"><input type="checkbox" checked={editing.shopLook?.enabled ?? false} onChange={e => patch({ shopLook:{ enabled:e.target.checked,heading:editing.shopLook?.heading || "Shop the Look",description:editing.shopLook?.description || "",productIds:editing.shopLook?.productIds || [],columns:editing.shopLook?.columns || 3,showPrice:editing.shopLook?.showPrice ?? true } })} /> Show a product section after the article</label>
          {(editing.shopLook?.enabled ?? false) && <>
            <AdminFormField label="Section heading" htmlFor="shop-look-heading"><AdminInput id="shop-look-heading" value={editing.shopLook?.heading ?? "Shop the Look"} onChange={e => patch({ shopLook:{ ...editing.shopLook!,heading:e.target.value } })} /></AdminFormField>
            <AdminFormField label="Description" htmlFor="shop-look-description"><AdminTextarea id="shop-look-description" value={editing.shopLook?.description ?? ""} onChange={e => patch({ shopLook:{ ...editing.shopLook!,description:e.target.value } })} /></AdminFormField>
            <div className="adm-field-grid"><AdminFormField label="Desktop columns" htmlFor="shop-look-columns"><AdminSelect id="shop-look-columns" value={editing.shopLook?.columns ?? 3} onChange={e => patch({ shopLook:{ ...editing.shopLook!,columns:Number(e.target.value) as 2 | 3 | 4 } })}><option value={2}>Two</option><option value={3}>Three</option><option value={4}>Four</option></AdminSelect></AdminFormField><label className="adm-check-label"><input type="checkbox" checked={editing.shopLook?.showPrice ?? true} onChange={e => patch({ shopLook:{ ...editing.shopLook!,showPrice:e.target.checked } })} /> Show prices</label></div>
            <button type="button" className="adm-secondary-button" onClick={() => setShopLookOpen(true)}>Select products ({editing.shopLook?.productIds.length ?? 0})</button>
            {editing.shopLook?.productIds.map((id,i) => <div className="adm-subrow-head" key={id}><span>Catalog product · {id.slice(0,8)}</span><button type="button" onClick={() => patch({ shopLook:{ ...editing.shopLook!,productIds:editing.shopLook!.productIds.filter(value => value !== id) } })}>Remove</button><button type="button" disabled={!i} onClick={() => { const ids=[...editing.shopLook!.productIds]; [ids[i-1],ids[i]]=[ids[i],ids[i-1]]; patch({ shopLook:{ ...editing.shopLook!,productIds:ids } }); }}>Up</button><button type="button" disabled={i===editing.shopLook!.productIds.length-1} onClick={() => { const ids=[...editing.shopLook!.productIds]; [ids[i+1],ids[i]]=[ids[i],ids[i+1]]; patch({ shopLook:{ ...editing.shopLook!,productIds:ids } }); }}>Down</button></div>)}
            {shopLookOpen && <ProductPicker open onClose={() => setShopLookOpen(false)} selected={editing.shopLook?.productIds ?? []} single={false} onApply={ids => { patch({ shopLook:{ ...editing.shopLook!,productIds:ids } }); setShopLookOpen(false); }} />}
          </>}
        </div></section>
      </aside>
    </div>
  </>;
  return <>
    <AdminPageHeader title="Blog management" description="Manage structured blog drafts and article previews." icon="content"
      action={<button className="adm-button" onClick={create}>Create blog draft</button>} />
    <p className="adm-product-notice">{backendReady ? "Existing articles remain available. New posts and drafts are stored in Supabase." : "Apply the OHIRAA blog CMS migration to enable persistent drafts, publishing and product search. Existing articles remain available."}</p>
    <section className="adm-panel"><div className="adm-product-toolbar">
      <AdminInput type="search" aria-label="Search blogs" placeholder="Search title" value={query} onChange={e => setQuery(e.target.value)} />
      <AdminSelect aria-label="Category" value={category} onChange={e => setCategory(e.target.value)}><option value="all">All categories</option>{[...new Set(documents.map(d => d.category).filter(Boolean))].map(c => <option key={c}>{c}</option>)}</AdminSelect>
      <AdminSelect aria-label="Author" value={author} onChange={e => setAuthor(e.target.value)}><option value="all">All authors</option>{[...new Set(documents.map(d => d.author).filter(Boolean))].map(a => <option key={a}>{a}</option>)}</AdminSelect>
      <AdminSelect aria-label="Status" value={status} onChange={e => setStatus(e.target.value)}><option value="all">All statuses</option><option value="source">Source article</option><option value="draft">Draft</option><option value="published">Published</option></AdminSelect>
      <AdminSelect aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}><option value="title">Title A–Z</option><option value="desc">Title Z–A</option></AdminSelect>
    </div>
    {filtered.map(d => <article key={d.id} className="adm-blog-row">{d.featured.src && <Image src={d.featured.src} alt="" width={62} height={62} unoptimized className="adm-blog-list-thumb" />}<div className="adm-blog-list-copy"><strong>{d.title || "Untitled"}</strong><small>{d.category || "No category"} · {d.author || "No author"}</small><small>{d.publicationStatus ? d.publicationStatus[0].toUpperCase()+d.publicationStatus.slice(1) : "Existing source article"} · Updated {d.updatedAt ? new Date(d.updatedAt).toLocaleDateString() : "not yet saved"}{d.publishedAt ? ` · Published ${new Date(d.publishedAt).toLocaleDateString()}` : ""}</small></div>
      <div className="adm-row-actions"><button onClick={() => open(d)}>{d.publicationStatus ? "Edit post" : "Create draft from article"}</button><button onClick={() => { open(d); setView("preview"); }}>Preview</button>
        <button onClick={() => duplicate(d)}>Duplicate</button>
        {d.publicationStatus && <button onClick={async () => { if (!window.confirm(`Delete “${d.title}”? This cannot be undone.`)) return; const response = await fetch(`/api/admin/blog?id=${encodeURIComponent(d.id)}`,{ method:"DELETE" }); if (response.ok) { setDrafts(old => { const next={...old}; delete next[d.id]; return next; }); router.refresh(); } else { const result = await response.json(); window.alert(result.error || "Could not delete the blog."); } }}>Delete</button>}
        {drafts[d.id] && <button onClick={() => { if (window.confirm("Discard this session draft?")) setDrafts(old => { const next = { ...old }; delete next[d.id]; return next; }); }}>Discard draft</button>}
      </div>
    </article>)}
    {!filtered.length && <AdminEmptyState title="No matching blogs" description="Adjust the filters or create a draft." />}
    </section>
  </>;
}
