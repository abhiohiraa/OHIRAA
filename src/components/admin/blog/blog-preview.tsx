"use client";
import Image from "next/image";
import Link from "next/link";
import { BlogContents } from "@/app/blog/[slug]/blog-contents";
import { BlogCard } from "@/components/blog-card";
import { BlogWriterCard } from "@/components/blog-writer-card";
import { StorefrontProductCard } from "@/components/storefront-product-card";
import type { AdminProduct } from "@/lib/admin/services/products";
import { headingAnchors, type BlogBlock, type BlogDocument, type Paragraph } from "@/lib/admin/blog/model";
import styles from "@/app/blog/[slug]/blog-detail.module.css";
import extra from "./blog-preview.module.css";
import { sanitizeRichTextHtml } from "@/lib/sanitize-html";

function RichParagraph({ p }: { p: Paragraph }) {
  const content = p.runs.map((run,i) => {
    let value: React.ReactNode = run.text;
    if (run.bold) value = <strong>{value}</strong>;
    if (run.italic) value = <em>{value}</em>;
    if (run.underline) value = <u>{value}</u>;
    if (run.href) value = <Link href={run.href}>{value}</Link>;
    return <span key={i}>{value}</span>;
  });
  const style = { textAlign:p.align };
  if (p.style === "ordered") return <ol style={style}><li>{content}</li></ol>;
  if (p.style === "unordered") return <ul style={style}><li>{content}</li></ul>;
  return <p style={style}>{content}</p>;
}
function Block({ block:b, anchor, products }: { block: BlogBlock; anchor?: string; products: AdminProduct[] }) {
  const images = b.media.map((m,i) => <figure key={i} className={extra.figure} data-width={m.width ?? "full"} data-ratio={m.ratio ?? "original"}>
    {m.src && (m.mobileSrc ? <picture><source media="(max-width: 640px)" srcSet={m.mobileSrc} /><Image src={m.src} alt={m.alt} width={740} height={420} unoptimized /></picture> :
      <Image src={m.src} alt={m.alt} width={740} height={420} unoptimized />)}
    {m.caption && <figcaption>{m.caption}</figcaption>}
  </figure>);
  if (b.type === "heading") return b.level === 3 ? <h3 id={anchor ?? b.id}>{b.heading}</h3> : <h2 id={anchor ?? b.id}>{b.heading}</h2>;
  if (b.type === "richText") return <div>{b.paragraphs.map((p,i) => <RichParagraph key={i} p={p} />)}</div>;
  if (b.type === "image") return <>{images[0]}</>;
  if (b.type === "gallery") return <div className={extra.gallery} style={{ "--columns":b.columns } as React.CSSProperties}>{images}</div>;
  if (b.type === "imageText") return <div className={extra.imageText} data-side={b.alignment}>
    {images[0]}<div><h2>{b.heading}</h2><p>{b.text}</p></div>
  </div>;
  if (b.type === "products" || b.type === "featuredProduct") {
    const selected = b.productIds.flatMap(id => { const p = products.find(item => item.id === id); return p ? [p] : []; });
    if (!selected.length) return null;
    return <section><h2>{b.heading}</h2><div className={b.layout === "carousel" ? extra.carousel : styles.shelfGrid}>
      {selected.map(p => p.media[0] && <StorefrontProductCard key={p.id} wishlistPrefix="blog" product={{
        id:p.id,name:p.title,image:p.media[0].path,href:`/products/${p.slug}`,price:b.showPrice ? Number(p.price) : undefined,
      }} />)}
    </div>{b.type === "featuredProduct" && b.text && <p>{b.text}</p>}</section>;
  }
  if (b.type === "quote") return <blockquote><p>{b.text}</p><cite>{b.attribution}</cite></blockquote>;
  if (b.type === "info") return <aside className={styles.summaryBox}><h2>{b.heading}</h2><p>{b.text}</p></aside>;
  if (b.type === "table") return <section><h2>{b.heading}</h2><div className={styles.tableScroll}><table><tbody>
    {b.rows.map((row,i) => <tr key={i}>{row.map((cell,j) => i === 0 ? <th key={j}>{cell}</th> : <td key={j}>{cell}</td>)}</tr>)}
  </tbody></table></div></section>;
  if (b.type === "faq") return <section className={styles.faqSection}><h2>{b.heading || "FAQs"}</h2><div className={styles.faqList}>
    {b.faqs.map((f,i) => <details key={i} className={styles.faqItem}><summary>{f.question}</summary><p>{f.answer}</p></details>)}
  </div></section>;
  if (b.type === "video") return <figure className={extra.figure}>{b.url && <video controls src={b.url} poster={b.media[0]?.src || undefined} />}
    {b.text && <figcaption>{b.text}</figcaption>}</figure>;
  if (b.type === "divider") return <hr />;
  if (b.type === "cta") return <section><h2>{b.heading}</h2><p>{b.text}</p>{b.url && <Link href={b.url}>{b.label || "Read more"}</Link>}</section>;
  return null;
}
export function BlogPreview({ doc, products, device = "desktop", related = [], sourceIds = [] }: { doc: BlogDocument; products: AdminProduct[]; device?: "desktop" | "tablet" | "mobile"; related?: BlogDocument[]; sourceIds?: string[] }) {
  const anchors = headingAnchors(doc.blocks);
  return <div className={`${styles.page} ${device === "mobile" ? extra.mobile : device === "tablet" ? extra.tablet : ""}`}>
    <div className={styles.wrap}>
      <nav className={`${styles.breadcrumb} site-breadcrumb`} aria-label="Breadcrumb"><span>Home / Blog / {doc.title || "Untitled"}</span></nav>
      <header className={styles.articleHeader}><p className={styles.eyebrow}>THE OHIRAA BLOG</p><h1>{doc.title || "Untitled article"}</h1></header>
      {doc.hero.src && <figure className={styles.heroFigure}><div className={styles.heroMedia}><Image src={doc.hero.src} alt={doc.hero.alt} fill sizes="100vw" unoptimized /></div></figure>}
      <div className={`${styles.articleShell} ${extra.shell}`}>
        <aside className={styles.contentsRail}>{anchors.length > 0 && <BlogContents items={anchors.map(a => ({ id:a.id,label:a.label }))} />}</aside>
        <article className={styles.articleBody}>
          {doc.contentHtml && <div dangerouslySetInnerHTML={{ __html:sanitizeRichTextHtml(doc.contentHtml) }} />}
          {doc.blocks.map(b => <Block key={b.id} block={b} anchor={anchors.find(a => a.blockId === b.id)?.id} products={products} />)}
          {doc.author === "OHIRAA" ? <BlogWriterCard /> : doc.author && <section className={styles.summaryBox}><h2>About the writer</h2><p>{doc.author}</p></section>}
          {related.length > 0 && <section><h2>Related articles</h2><div className={styles.relatedGrid}>{related.map(r =>
            sourceIds.includes(r.id) ? <BlogCard key={r.id} article={{ id:r.id,title:r.title,deck:r.excerpt,image:r.featured.src }} /> :
              <p key={r.id}>{r.title || "Untitled draft"}</p>)}</div></section>}
        </article>
      </div>
    </div>
  </div>;
}
