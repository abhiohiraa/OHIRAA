import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Footer, Header } from "@/components/chrome";
import { BlogCard } from "@/components/blog-card";
import { BlogWriterCard } from "@/components/blog-writer-card";
import FadeContent from "@/components/react-bits/fade-content";
import { StorefrontProductCard } from "@/components/storefront-product-card";
import { allCollectionProducts } from "@/lib/collection-catalogs";
import { getBlogArticle, blogArticles, type BlogProductPick, type BlogSectionBlock } from "@/lib/blog-articles";
import { BlogContents } from "./blog-contents";
import styles from "./blog-detail.module.css";
import { CmsBlogArticle } from "@/components/blog/cms-blog-article";
import { getBlogRedirect, getPublishedBlog } from "@/lib/admin/blog/public";
import "../cms-blog.css";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return blogArticles.map((article) => ({ slug: article.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const saved = await getPublishedBlog(slug);
  if (saved) return { title: saved.document.seoTitle || `${saved.title} | The OHIRAA Blog`, description: saved.document.metaDescription || saved.document.excerpt };
  const article = getBlogArticle(slug);
  if (!article) {
    return { title: "The OHIRAA Blog" };
  }
  return {
    title: `${article.title} | The OHIRAA Blog`,
    description: article.deck,
  };
}

function EditorialSection({ block }: { block: BlogSectionBlock }) {
  return (
    <FadeContent as="section" effect="mist" duration={1.2} className={styles.sectionBlock} id={`section-${block.heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`}>
      <h2>{block.heading}</h2>
      {block.body.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {block.bullets && (
        <ul className={styles.bulletList}>
          {block.bullets.map((item) => (
            <li key={item.label}>
              <strong>{item.label}:</strong> {item.detail}
            </li>
          ))}
        </ul>
      )}
    </FadeContent>
  );
}

function ProductShelf({ title, items }: { title: string; items: BlogProductPick[] }) {
  return (
    <section className={styles.shelfSection} aria-label={title}>
      <h3 className={styles.shelfHeading}>{title}</h3>
      <div className={styles.shelfGrid}>
        {items.map((item) => {
          const catalogProduct = allCollectionProducts.find((product) => product.name === item.name);
          const id = catalogProduct?.slug ?? item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
          return (
            <StorefrontProductCard
              key={id}
              product={{
                id,
                name: item.name,
                price: catalogProduct?.price,
                image: item.image,
                href: item.href,
                studio: catalogProduct?.studio,
              }}
              wishlistPrefix="blog"
            />
          );
        })}
      </div>
    </section>
  );
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const saved = await getPublishedBlog(slug);
  if (saved) return <CmsBlogArticle post={saved} />;
  const target = await getBlogRedirect(slug);
  if (target) permanentRedirect(`/blog/${target}`);
  const article = getBlogArticle(slug);

  if (!article) {
    notFound();
  }

  const relatedArticles = blogArticles.filter((item) => item.id !== article.id);
  const contentSections = [
    article.firstSection,
    article.secondSection,
    article.thirdSection,
    article.fourthSection,
    article.closingNote,
  ];
  const tableRows = article.firstSection.bullets ?? contentSections.slice(0, 3).map((section) => ({
    label: section.heading,
    detail: section.body[0],
  }));

  const sectionId = (heading: string) => `section-${heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
  const contentsItems = [
    ...contentSections.map((section) => ({ id: sectionId(section.heading), label: section.heading })),
    { id: "story-faqs-heading", label: "Frequently Asked Questions" },
  ];

  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className={styles.wrap}>
          <nav className={`${styles.breadcrumb} site-breadcrumb`} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/blog">Blog</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{article.title}</span>
          </nav>

          <FadeContent as="header" className={styles.articleHeader} effect="mist" duration={1.8} trigger="mount">
            <p className={styles.eyebrow}>THE OHIRAA BLOG</p>
            <h1>{article.title}</h1>
          </FadeContent>

          <FadeContent as="figure" className={styles.heroFigure} effect="mist" delay={0.1} duration={1.8} trigger="mount">
            <div className={styles.heroMedia}>
              <Image
                src={article.heroImage}
                alt={article.heroImageAlt}
                fill
                priority
                sizes="(max-width: 640px) 100vw, (max-width: 1200px) 92vw, 1080px"
              />
            </div>
          </FadeContent>

          <div className={styles.articleShell}>
            <aside className={styles.contentsRail} aria-label="Article contents">
              <BlogContents items={contentsItems} />
            </aside>

            <article className={styles.articleBody}>
              <section className={styles.summaryBox} aria-labelledby="article-summary-title">
                <h2 id="article-summary-title">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                    <path d="M12 2l2.1 6.9L21 11l-6.9 2.1L12 20l-2.1-6.9L3 11l6.9-2.1L12 2z" />
                  </svg>
                  <span>AI Summary</span>
                </h2>
                <p>{article.summary}</p>
                <ul>
                  {(article.firstSection.bullets ?? contentSections.slice(0, 3).map((section) => ({ label: section.heading, detail: section.body[0] })))
                    .slice(0, 3)
                    .map((point) => <li key={point.label}>{point.label}</li>)}
                </ul>
              </section>

              <div className={styles.introBlock}>
                {article.intro.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>

              <EditorialSection block={article.firstSection} />

              <section className={styles.articleTable} aria-labelledby="article-table-title">
                <h2 id="article-table-title">Key Points at a Glance</h2>
                <div className={styles.tableScroll}>
                  <table>
                    <thead><tr><th scope="col">Focus</th><th scope="col">What to know</th></tr></thead>
                    <tbody>
                      {tableRows.map((row) => (
                        <tr key={row.label}><th scope="row">{row.label}</th><td>{row.detail}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <figure className={`${styles.wideFigure} ${article.wideImage.contain ? styles.wideFigureContain : ""}`}>
                <div className={styles.wideMedia}>
                  <Image
                    src={article.wideImage.src}
                    alt={article.wideImage.alt}
                    fill
                    sizes="(max-width: 760px) 100vw, 740px"
                  />
                </div>
              </figure>

              <EditorialSection block={article.secondSection} />

              <ProductShelf title={article.firstShelfTitle} items={article.firstShelf} />

              <EditorialSection block={article.thirdSection} />

              <div className={styles.pairGrid}>
                {article.pairImages.map((img) => (
                  <figure className={styles.pairFigure} key={img.src}>
                    <div className={styles.pairMedia}>
                      <Image src={img.src} alt={img.alt} fill sizes="(max-width: 640px) 100vw, 360px" />
                    </div>
                  </figure>
                ))}
              </div>

              <EditorialSection block={article.fourthSection} />

              <ProductShelf title={article.secondShelfTitle} items={article.secondShelf} />

              <figure className={styles.wideFigure}>
                <div className={styles.wideMedia}>
                  <Image
                    src={article.closingImage.src}
                    alt={article.closingImage.alt}
                    fill
                    sizes="(max-width: 760px) 100vw, 740px"
                  />
                </div>
              </figure>

              <EditorialSection block={article.closingNote} />

              <section className={styles.faqSection} aria-labelledby="story-faqs-heading">
                <h2 id="story-faqs-heading">FAQs</h2>
                <div className={styles.faqList}>
                  {article.faqs.map((faq, index) => (
                    <details className={styles.faqItem} key={faq.question}>
                      <summary>
                        <span>{index + 1}. {faq.question}</span>
                        <span className={styles.faqPlus} aria-hidden="true">+</span>
                      </summary>
                      <p>{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </section>

              <section className={styles.suggestedReads} aria-label="Suggested Reads">
                <h2>Suggested Reads</h2>
                <ul>
                  {relatedArticles.map((item) => (
                    <li key={item.id}>
                      <Link href={`/blog/${item.id}`}>{item.title}</Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/lookbook/bloom">BLOOM — A Bloom of Brilliance (Look Book)</Link>
                  </li>
                </ul>
              </section>
            </article>
          </div>

          <BlogWriterCard />

          <section className={styles.relatedSection} aria-labelledby="more-stories-heading">
            <div className={styles.relatedInner}>
              <div className={styles.relatedHeader}>
                <h2 id="more-stories-heading">More from The OHIRAA Blog</h2>
                <Link className="appointment-button" href="/blog">
                  See More <span aria-hidden="true">→</span>
                </Link>
              </div>
              <div className={styles.relatedGrid}>
                {blogArticles.map((item) => (
                  <BlogCard
                    article={item}
                    headingLevel="h3"
                    sizes="(max-width: 640px) 92vw, (max-width: 900px) 30vw, 360px"
                    key={item.id}
                  />
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
