"use client";
import { useState } from "react";
import { AdminFormField, AdminInput, AdminSelect, AdminTextarea } from "../admin-ui";
import { ProductPicker } from "./product-picker";
import { paragraph, textRun, type BlogBlock, type BlogImage, type Paragraph } from "@/lib/admin/blog/model";
import type { AdminProduct } from "@/lib/admin/services/products";
import type { LocalAsset } from "@/lib/admin/studio/media-model";

function Field({ label, id, value, onChange, multiline = false }: { label: string; id: string; value: string; onChange: (v: string) => void; multiline?: boolean }) {
  return <AdminFormField label={label} htmlFor={id}>{multiline ? <AdminTextarea id={id} rows={3} value={value} onChange={e => onChange(e.target.value)} /> :
    <AdminInput id={id} value={value} onChange={e => onChange(e.target.value)} />}</AdminFormField>;
}
export function ImageFields({ image, assets, id, onChange }: { image: BlogImage; assets: LocalAsset[]; id: string; onChange: (image: BlogImage) => void }) {
  const [query,setQuery] = useState("");
  const [uploading,setUploading] = useState(false);
  const [uploadError,setUploadError] = useState("");
  const options = assets.filter(a => a.type === "image" && (a.path === image.src || a.path === image.mobileSrc || a.name.toLowerCase().includes(query.toLowerCase())));
  return <div className="adm-editor-subrow">
    <AdminFormField label="Upload or choose an image" htmlFor={id + "-upload"}><AdminInput id={id + "-upload"} type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploading} onChange={async e => {
      const file = e.target.files?.[0]; if (!file) return;
      setUploading(true); setUploadError("");
      try { const body = new FormData(); body.append("file",file); const response = await fetch("/api/admin/media",{ method:"POST",body }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Image upload failed."); onChange({ ...image,src:data.path,alt:image.alt || file.name.replace(/\.[^.]+$/,"") }); }
      catch (error) { setUploadError(error instanceof Error ? error.message : "Image upload failed."); }
      finally { setUploading(false); e.target.value = ""; }
    }} /></AdminFormField>
    {uploading && <p role="status">Uploading image…</p>}{uploadError && <p role="alert">{uploadError}</p>}
    <AdminFormField label="Search images" htmlFor={id + "-search"}><AdminInput id={id + "-search"} type="search" value={query} onChange={e => setQuery(e.target.value)} /></AdminFormField>
    <AdminFormField label="Image reference" htmlFor={id + "-src"}><AdminSelect id={id + "-src"} value={image.src} onChange={e => onChange({ ...image,src:e.target.value })}>
      <option value="">Choose image</option>{options.map(a => <option key={a.path} value={a.path}>{a.path}</option>)}
    </AdminSelect></AdminFormField>
    <AdminFormField label="Mobile image (optional)" htmlFor={id + "-mobile"}><AdminSelect id={id + "-mobile"} value={image.mobileSrc ?? ""} onChange={e => onChange({ ...image,mobileSrc:e.target.value })}>
      <option value="">Use main image</option>{options.map(a => <option key={a.path} value={a.path}>{a.path}</option>)}
    </AdminSelect></AdminFormField>
    <AdminFormField label="Width" htmlFor={id + "-width"}><AdminSelect id={id + "-width"} value={image.width ?? "full"} onChange={e => onChange({ ...image,width:e.target.value as BlogImage["width"] })}>
      <option value="full">Full</option><option value="wide">Wide</option><option value="inline">Inline</option>
    </AdminSelect></AdminFormField>
    <AdminFormField label="Aspect ratio" htmlFor={id + "-ratio"}><AdminSelect id={id + "-ratio"} value={image.ratio ?? "original"} onChange={e => onChange({ ...image,ratio:e.target.value as BlogImage["ratio"] })}>
      <option value="original">Original</option><option value="landscape">Landscape</option><option value="square">Square</option><option value="portrait">Portrait</option>
    </AdminSelect></AdminFormField>
    <Field label="Alt text" id={id + "-alt"} value={image.alt} onChange={alt => onChange({ ...image,alt })} />
    <Field label="Caption" id={id + "-caption"} value={image.caption} onChange={caption => onChange({ ...image,caption })} />
  </div>;
}
export function BlockFields({ block:b, onChange, assets, products }: { block: BlogBlock; onChange: (b: BlogBlock) => void; assets: LocalAsset[]; products: AdminProduct[] }) {
  const [picker,setPicker] = useState(false);
  const patch = (change: Partial<BlogBlock>) => onChange({ ...b,...change });
  const field = (key: "heading" | "text" | "attribution" | "url" | "label", label: string, multiline = false) =>
    <Field label={label} id={b.id + "-" + key} value={b[key]} multiline={multiline} onChange={v => patch({ [key]:v })} />;
  const mediaChange = (index: number, image: BlogImage) => patch({ media:b.media.map((m,i) => i === index ? image : m) });
  function move<T>(items: T[], index: number, offset: number): T[] { const next = [...items]; const [item] = next.splice(index,1); next.splice(index+offset,0,item); return next; }
  function changeParagraph(index: number, p: Paragraph) { patch({ paragraphs:b.paragraphs.map((old,i) => i === index ? p : old) }); }
  const hasMedia = ["image","gallery","imageText"].includes(b.type);
  return <>
    {b.type === "heading" && <>{field("heading","Heading")}
      <AdminFormField label="Heading level" htmlFor={b.id + "-level"}><AdminSelect id={b.id + "-level"} value={b.level} onChange={e => patch({ level:Number(e.target.value) as 2 | 3 })}><option value={2}>H2</option><option value={3}>H3</option></AdminSelect></AdminFormField>
      <label className="adm-check-label"><input type="checkbox" checked={b.toc} onChange={e => patch({ toc:e.target.checked })} /> Include in table of contents</label>
    </>}
    {b.type === "richText" && <>
      {b.paragraphs.map((p,i) => <div className="adm-editor-subrow" key={i}>
        <AdminFormField label="Paragraph style" htmlFor={b.id + "-style-" + i}><AdminSelect id={b.id + "-style-" + i} value={p.style} onChange={e => changeParagraph(i,{ ...p,style:e.target.value as Paragraph["style"] })}>
          <option value="paragraph">Paragraph</option><option value="ordered">Numbered list item</option><option value="unordered">Bullet list item</option>
        </AdminSelect></AdminFormField>
        <AdminFormField label="Alignment" htmlFor={b.id + "-align-" + i}><AdminSelect id={b.id + "-align-" + i} value={p.align} onChange={e => changeParagraph(i,{ ...p,align:e.target.value as Paragraph["align"] })}>
          <option value="left">Left</option><option value="center">Center</option><option value="right">Right</option>
        </AdminSelect></AdminFormField>
        {p.runs.map((r,j) => <div key={j} className="adm-editor-subrow">
          <Field label="Text" id={`${b.id}-text-${i}-${j}`} value={r.text} multiline onChange={text => changeParagraph(i,{ ...p,runs:p.runs.map((v,k) => k === j ? { ...v,text } : v) })} />
          <div className="adm-row-actions">{(["bold","italic","underline"] as const).map(k => <label key={k} className="adm-check-label"><input type="checkbox" checked={r[k]} onChange={e => changeParagraph(i,{ ...p,runs:p.runs.map((v,n) => n === j ? { ...v,[k]:e.target.checked } : v) })} />{k}</label>)}</div>
          <Field label="Link URL (optional)" id={`${b.id}-link-${i}-${j}`} value={r.href} onChange={href => changeParagraph(i,{ ...p,runs:p.runs.map((v,k) => k === j ? { ...v,href } : v) })} />
          <button className="adm-secondary-button" onClick={() => changeParagraph(i,{ ...p,runs:p.runs.filter((_,k) => k !== j) })}>Remove text span</button>
        </div>)}
        <button className="adm-secondary-button" onClick={() => changeParagraph(i,{ ...p,runs:[...p.runs,textRun()] })}>Add text span</button>
        <button className="adm-secondary-button" onClick={() => patch({ paragraphs:b.paragraphs.filter((_,n) => n !== i) })}>Remove paragraph</button>
      </div>)}
      <button className="adm-secondary-button" onClick={() => patch({ paragraphs:[...b.paragraphs,paragraph()] })}>Add paragraph</button>
    </>}
    {hasMedia && <>
      {b.type === "imageText" && <>{field("heading","Heading")}{field("text","Description",true)}
        <AdminFormField label="Image side" htmlFor={b.id + "-side"}><AdminSelect id={b.id + "-side"} value={b.alignment} onChange={e => patch({ alignment:e.target.value as "left" | "right" })}><option>left</option><option>right</option></AdminSelect></AdminFormField></>}
      {b.type === "gallery" && <AdminFormField label="Columns" htmlFor={b.id + "-cols"}><AdminSelect id={b.id + "-cols"} value={b.columns} onChange={e => patch({ columns:Number(e.target.value) as 2 | 3 })}><option value={2}>Two</option><option value={3}>Three</option></AdminSelect></AdminFormField>}
      {b.media.map((m,i) => <div key={i}>
        <ImageFields image={m} assets={assets} id={`${b.id}-image-${i}`} onChange={v => mediaChange(i,v)} />
        {b.type === "gallery" && <div className="adm-row-actions"><button disabled={!i} onClick={() => patch({ media:move(b.media,i,-1) })}>Up</button>
          <button disabled={i === b.media.length-1} onClick={() => patch({ media:move(b.media,i,1) })}>Down</button>
          <button onClick={() => patch({ media:b.media.filter((_,n) => n !== i) })}>Remove</button></div>}
      </div>)}
      {(b.type === "gallery" || !b.media.length) && <button className="adm-secondary-button" onClick={() => patch({ media:[...b.media,{ src:"",alt:"",caption:"" }] })}>Add image</button>}
    </>}
    {(b.type === "products" || b.type === "featuredProduct") && <>
      {field("heading","Section heading")}
      {b.type === "featuredProduct" && field("text","Editorial description",true)}
      {b.type === "products" && <AdminFormField label="Layout" htmlFor={b.id + "-layout"}><AdminSelect id={b.id + "-layout"} value={b.layout} onChange={e => patch({ layout:e.target.value as "grid" | "carousel" })}><option value="grid">Grid</option><option value="carousel">Carousel</option></AdminSelect></AdminFormField>}
      <label className="adm-check-label"><input type="checkbox" checked={b.showPrice} onChange={e => patch({ showPrice:e.target.checked })} /> Show prices</label>
      {b.productIds.map((id,i) => <div className="adm-subrow-head" key={id}><span>{products.find(p => p.id === id)?.title ?? `Missing product: ${id}`}</span>
        <div className="adm-row-actions"><button disabled={!i} onClick={() => patch({ productIds:move(b.productIds,i,-1) })}>Up</button>
          <button disabled={i === b.productIds.length-1} onClick={() => patch({ productIds:move(b.productIds,i,1) })}>Down</button>
          <button onClick={() => patch({ productIds:b.productIds.filter(x => x !== id) })}>Remove</button></div></div>)}
      <button className="adm-secondary-button" onClick={() => setPicker(true)}>Select products</button>
      {picker && <ProductPicker open onClose={() => setPicker(false)} products={products} selected={b.productIds} single={b.type === "featuredProduct"} onApply={ids => { patch({ productIds:ids }); setPicker(false); }} />}
    </>}
    {b.type === "quote" && <>{field("text","Quote",true)}{field("attribution","Attribution")}</>}
    {b.type === "info" && <>{field("heading","Heading")}{field("text","Description",true)}</>}
    {b.type === "cta" && <>{field("heading","Heading")}{field("text","Description",true)}{field("label","Button label")}{field("url","Destination URL")}</>}
    {b.type === "video" && <>
      <AdminFormField label="Video asset" htmlFor={b.id + "-video"}><AdminSelect id={b.id + "-video"} value={b.url} onChange={e => patch({ url:e.target.value })}>
        <option value="">Choose video</option>{assets.filter(a => a.type === "video").map(a => <option key={a.path} value={a.path}>{a.name}</option>)}
      </AdminSelect></AdminFormField>
      {field("text","Caption")}
      {b.media[0] ? <ImageFields image={b.media[0]} assets={assets} id={b.id + "-poster"} onChange={v => mediaChange(0,v)} /> :
        <button className="adm-secondary-button" onClick={() => patch({ media:[{ src:"",alt:"",caption:"" }] })}>Add poster</button>}
    </>}
    {b.type === "faq" && <>{field("heading","FAQ heading")}
      {b.faqs.map((f,i) => <div className="adm-editor-subrow" key={i}>
        <Field label="Question" id={`${b.id}-q-${i}`} value={f.question} onChange={question => patch({ faqs:b.faqs.map((v,n) => n === i ? { ...v,question } : v) })} />
        <Field label="Answer" id={`${b.id}-a-${i}`} value={f.answer} multiline onChange={answer => patch({ faqs:b.faqs.map((v,n) => n === i ? { ...v,answer } : v) })} />
        <div className="adm-row-actions"><button disabled={!i} onClick={() => patch({ faqs:move(b.faqs,i,-1) })}>Up</button><button disabled={i === b.faqs.length-1} onClick={() => patch({ faqs:move(b.faqs,i,1) })}>Down</button><button onClick={() => patch({ faqs:b.faqs.filter((_,n) => n !== i) })}>Remove</button></div>
      </div>)}
      <button className="adm-secondary-button" onClick={() => patch({ faqs:[...b.faqs,{ question:"",answer:"" }] })}>Add question</button>
    </>}
    {b.type === "table" && <>{field("heading","Table heading")}
      {b.rows.map((row,i) => <div className="adm-editor-subrow" key={i}><strong>{i === 0 ? "Header row" : `Row ${i+1}`}</strong>
        {row.map((cell,j) => <Field key={j} label={`Column ${j+1}`} id={`${b.id}-cell-${i}-${j}`} value={cell} onChange={v => patch({ rows:b.rows.map((r,n) => n === i ? r.map((c,k) => k === j ? v : c) : r) })} />)}
        <button className="adm-secondary-button" disabled={!i} onClick={() => patch({ rows:b.rows.filter((_,n) => n !== i) })}>Remove row</button>
      </div>)}
      <div className="adm-row-actions"><button className="adm-secondary-button" onClick={() => patch({ rows:[...b.rows,Array(b.rows[0]?.length || 2).fill("")] })}>Add row</button>
        <button className="adm-secondary-button" onClick={() => patch({ rows:b.rows.map(r => [...r,""]) })}>Add column</button>
        <button className="adm-secondary-button" disabled={(b.rows[0]?.length ?? 0) <= 1} onClick={() => patch({ rows:b.rows.map(r => r.slice(0,-1)) })}>Remove column</button></div>
    </>}
  </>;
}
