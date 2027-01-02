import Image from "next/image";
import Link from "next/link";
import { Footer, Header } from "@/components/chrome";
import { StorefrontProductCard } from "@/components/storefront-product-card";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import { sanitizeRichTextHtml } from "@/lib/sanitize-html";
import type { PublishedBlog } from "@/lib/admin/blog/public";
import { getPublishedBlogs } from "@/lib/admin/blog/public";
import { blogArticles } from "@/lib/blog-articles";

export async function CmsBlogArticle({ post }: { post: PublishedBlog }) {
  const doc = post.document;
  const ids = [...new Set([...(Array.isArray(doc.blocks) ? doc.blocks : []).flatMap((block: any) => Array.isArray(block.productIds) ? block.productIds : []), ...(doc.shopLook?.enabled && Array.isArray(doc.shopLook.productIds) ? doc.shopLook.productIds : [])])];
  const supabase = createSupabasePublicClient();
  const { data } = supabase && ids.length ? await supabase.from("products").select("id,slug,title,price_minor,compare_at_price_minor,online_store_published,status,product_media(public_url,kind,is_featured,sort_order)").in("id", ids).eq("status", "active").eq("online_store_published", true) : { data: [] };
  const products = (data ?? []).map((row: any) => {
    const media = (row.product_media ?? []).filter((item: any) => item.kind === "image").sort((a: any, b: any) => Number(b.is_featured) - Number(a.is_featured) || a.sort_order - b.sort_order);
    return { id: row.id, slug: row.slug, name: row.title, image: media[0]?.public_url ?? "", price: Number(row.price_minor ?? 0) / 100,
      compareAtPrice: row.compare_at_price_minor ? Number(row.compare_at_price_minor) / 100 : undefined };
  }).filter((p: any) => p.image);
  const productMap = new Map(products.map((p: any) => [p.id, p]));
  const publishedPosts = await getPublishedBlogs();
  const relatedCms = publishedPosts.filter(item => item.id !== post.id && (doc.relatedIds ?? []).includes(item.id));
  const relatedStatic = blogArticles.filter(item => (doc.relatedIds ?? []).includes(item.id));
  const safeHref = (value:string) => value.startsWith("/") && !value.startsWith("//") ? value : /^https:\/\//i.test(value) ? value : "";
  const hero = doc.hero?.src || doc.featured?.src;
  return <><Header /><main className="cms-blog-page"><div className="cms-blog-wrap">
    <nav className="site-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span> / </span><Link href="/blog">Blog</Link><span> / </span><span aria-current="page">{post.title}</span></nav>
    <header className="cms-blog-header"><p>THE OHIRAA BLOG</p><h1>{post.title}</h1>{doc.excerpt && <p className="cms-blog-deck">{doc.excerpt}</p>}{doc.author && <p className="cms-blog-byline">By {doc.author}{post.published_at ? ` · ${new Date(post.published_at).toLocaleDateString("en", { year:"numeric", month:"long", day:"numeric" })}` : ""}</p>}</header>
    {hero && <figure className="cms-blog-hero"><Image src={hero} alt={doc.hero?.alt || doc.featured?.alt || post.title} width={1440} height={720} priority unoptimized /></figure>}
    <article className="cms-blog-content">
      {doc.contentHtml && <div dangerouslySetInnerHTML={{ __html:sanitizeRichTextHtml(doc.contentHtml) }} />}
      {(doc.blocks ?? []).map((block: any) => {
        if (["products", "featuredProduct"].includes(block.type)) {
          const selected = (block.productIds ?? []).map((id: string) => productMap.get(id)).filter(Boolean) as typeof products;
          if (!selected.length) return null;
          return <section className={`cms-blog-products ${block.layout === "carousel" ? "cms-blog-products-scroll" : ""}`} key={block.id}><h2>{block.heading || "Discover the collection"}</h2>{block.text && <p>{block.text}</p>}<div className="cms-blog-product-grid" style={{ "--cms-columns":block.type === "featuredProduct" ? 1 : block.columns || 3 } as React.CSSProperties}>{selected.map(p => <StorefrontProductCard key={p.id} wishlistPrefix="blog" product={{ id:p.id,name:p.name,image:p.image,href:`/products/${p.slug}`,price:block.showPrice === false ? undefined : p.price,compareAtPrice:p.compareAtPrice }} />)}</div></section>;
        }
        if (block.type === "heading") return block.level === 3 ? <h3 key={block.id}>{block.heading}</h3> : <h2 key={block.id}>{block.heading}</h2>;
        if (block.type === "richText") return <div key={block.id}>{(block.paragraphs ?? []).map((paragraph:any,index:number) => <p key={index} style={{ textAlign:paragraph.align }}>{paragraph.runs?.map((run:any,runIndex:number) => { let content:any=run.text; if (run.bold) content=<strong>{content}</strong>; if (run.italic) content=<em>{content}</em>; if (run.underline) content=<u>{content}</u>; const href=safeHref(run.href); return href ? <a key={runIndex} href={href}>{content}</a> : <span key={runIndex}>{content}</span>; })}</p>)}</div>;
        if (["image","gallery"].includes(block.type)) return <div className="cms-blog-block-gallery" key={block.id}>{(block.media ?? []).map((media:any,index:number) => media.src && <figure key={index}><Image src={media.src} alt={media.alt || ""} width={1000} height={720} unoptimized /><figcaption>{media.caption}</figcaption></figure>)}</div>;
        if (block.type === "imageText") return <section className="cms-blog-image-text" key={block.id}>{block.media?.[0]?.src && <Image src={block.media[0].src} alt={block.media[0].alt || ""} width={700} height={520} unoptimized />}<div><h2>{block.heading}</h2><p>{block.text}</p></div></section>;
        if (block.type === "quote") return <blockquote key={block.id}>{block.text}<cite>{block.attribution}</cite></blockquote>;
        if (block.type === "info") return <aside className="cms-blog-info" key={block.id}><h2>{block.heading}</h2><p>{block.text}</p></aside>;
        if (block.type === "table") return <div className="cms-blog-table-wrap" key={block.id}><table><tbody>{(block.rows ?? []).map((row:string[],index:number) => <tr key={index}>{row.map((cell:string,cellIndex:number) => index===0 ? <th key={cellIndex}>{cell}</th> : <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table></div>;
        if (block.type === "faq") return <section key={block.id}><h2>{block.heading || "Frequently asked questions"}</h2>{(block.faqs ?? []).map((faq:any,index:number) => <details key={index}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</section>;
        if (block.type === "video" && safeHref(block.url)) return <video key={block.id} controls preload="metadata" src={safeHref(block.url)}>{block.label || "Article video"}</video>;
        if (block.type === "divider") return <hr key={block.id} />;
        if (block.type === "cta" && safeHref(block.url)) return <p key={block.id}><a href={safeHref(block.url)}>{block.label || block.heading || "Explore"}</a></p>;
        return null;
      })}
      {(relatedCms.length > 0 || relatedStatic.length > 0) && <section className="cms-blog-related"><h2>Related articles</h2><div>{relatedCms.map(item => <Link key={item.id} href={`/blog/${item.slug}`}>{item.title}</Link>)}{relatedStatic.map(item => <Link key={item.id} href={`/blog/${item.id}`}>{item.title}</Link>)}</div></section>}
      {doc.shopLook?.enabled && <section className="cms-blog-products cms-blog-shop-look"><h2>{doc.shopLook.heading || "Shop the Look"}</h2>{doc.shopLook.description && <p>{doc.shopLook.description}</p>}<div className="cms-blog-product-grid" style={{ "--cms-columns":doc.shopLook.columns || 3 } as React.CSSProperties}>{(doc.shopLook.productIds ?? []).map((id: string) => productMap.get(id)).filter(Boolean).map((p: any) => <StorefrontProductCard key={p.id} wishlistPrefix="blog" product={{ id:p.id,name:p.name,image:p.image,href:`/products/${p.slug}`,price:doc.shopLook.showPrice === false ? undefined : p.price,compareAtPrice:p.compareAtPrice }} />)}</div></section>}
    </article>
  </div></main><Footer /></>;
}
