import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Footer, Header } from "@/components/chrome";
import { BlogCard } from "@/components/blog-card";
import { blogArticles } from "@/lib/blog-articles";
import styles from "./blog.module.css";
import { getPublishedBlogs } from "@/lib/admin/blog/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "The OHIRAA Blog | Stories of Craft and Purpose",
  description: "Explore the diamond knowledge, perspective and purpose behind OHIRAA fine jewellery.",
};

const lookbookHighlights = [
  {
    title: "BLOOM — A Bloom of Brilliance",
    copy: "A bloom of brilliance, forever. Explore luminous floral diamond silhouettes from the OHIRAA Look Book.",
    href: "/lookbook/bloom",
    image: "/assets/lookbook/collection/image-1.png",
    imageAlt: "BLOOM fine jewellery collection editorial",
  },
  {
    title: "The OHIRAA Look Book",
    copy: "Stories of brilliance, crafted to be worn across BLOOM, AMORE and GRACE signature edits.",
    href: "/lookbook",
    image: "/assets/lookbook/collection/image-2.png",
    imageAlt: "OHIRAA Look Book collection editorial",
  },
] as const;

export default async function BlogPage() {
  const cmsPosts = await getPublishedBlogs();
  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className={styles.wrap}>
          <nav className={`${styles.breadcrumb} site-breadcrumb`} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page">Blog</span>
          </nav>

          <section className={styles.heroBand} aria-labelledby="blog-title">
            <span className={styles.railLabel} aria-hidden="true">LATEST</span>
            <div className={styles.heroGrid}>
              <div className={styles.heroCopy}>
                <p className={styles.heroEyebrow}>THE OHIRAA BLOG</p>
                <h1 id="blog-title">Where Heritage Finds Its Horizon</h1>
                <p className={styles.lead}>
                  A closer look at the diamond knowledge, perspective and purpose behind OHIRAA fine jewellery.
                </p>
                <Link className={styles.readArrowLink} href={`/blog/${blogArticles[0].id}`}>
                  Read <span aria-hidden="true">→</span>
                </Link>
              </div>
              <div className={styles.heroVisual}>
                <div className={styles.heroBackdrop} aria-hidden="true" />
                <div className={styles.heroImage}>
                  <Image
                    src="/assets/appointment/appointment-feature.png"
                    alt="Fine jewellery styled on a model’s hands"
                    fill
                    priority
                    sizes="(max-width: 720px) 100vw, 46vw"
                  />
                </div>
              </div>
            </div>
          </section>

          <section className={styles.recentBand} aria-label="Recent blog posts">
            <span className={styles.railLabel} aria-hidden="true">RECENT</span>
            <div className={styles.recentGrid}>
              {blogArticles.map((article) => (
                <BlogCard
                  article={article}
                  headingLevel="h2"
                  sizes="(max-width: 720px) 92vw, (max-width: 900px) 30vw, 340px"
                  key={article.id}
                />
              ))}
            </div>
          </section>

          {cmsPosts.length > 0 && <section className={styles.recentBand} aria-label="Latest OHIRAA journal posts">
            <span className={styles.railLabel} aria-hidden="true">LATEST</span>
            <div className={styles.recentGrid}>{cmsPosts.map(post => <BlogCard key={post.id} article={{ id:post.slug,title:post.title,deck:post.document.excerpt || "Discover the latest from OHIRAA.",image:post.document.featured?.src || post.document.hero?.src || "/assets/appointment/appointment-feature.png" }} headingLevel="h2" />)}</div>
          </section>}

          <section className={styles.stories} aria-label="Blog articles">
            {blogArticles.map((article, index) => (
              <article className={styles.story} data-image-side={index % 2 === 0 ? "left" : "right"} id={article.id} key={article.id}>
                <div className={styles.storyImage}>
                  <Image
                    src={article.image}
                    alt={article.imageAlt}
                    fill
                    sizes="(max-width: 720px) 100vw, 46vw"
                  />
                </div>
                <div className={styles.storyCopy}>
                  <p className={styles.storyIndex}>0{index + 1} / BLOG STORY</p>
                  <h2>{article.title}</h2>
                  <p className={styles.deck}>{article.deck}</p>
                  {article.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </article>
            ))}
          </section>
        </div>

        <section className={styles.craftBand} aria-labelledby="craft-spotlight-title">
          <div className={styles.wrap}>
            <div className={styles.craftLayout}>
              <span className={styles.railLabel} aria-hidden="true">CRAFT</span>
              <div className={styles.craftContent}>
                <div className={styles.craftFeature}>
                  <div className={styles.craftCopy}>
                    <h2 id="craft-spotlight-title">
                      Beyond the allure of every diamond lies a narrative of expertise, vision and purpose.
                    </h2>
                    <Link className={styles.readArrowLink} href="/about-us">
                      Read <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                  <div className={styles.craftFeatureImage}>
                    <Image
                      src="/assets/founder/warm-corporate-team-portrait1.png"
                      alt="OHIRAA founders and leadership portrait"
                      fill
                      sizes="(max-width: 720px) 100vw, 340px"
                    />
                  </div>
                </div>

                <div className={styles.spotlightGrid}>
                  {lookbookHighlights.map((item) => (
                    <article className={styles.spotlightCard} key={item.title}>
                      <Link href={item.href} className={styles.spotlightThumb} tabIndex={-1} aria-hidden="true">
                        <Image
                          src={item.image}
                          alt=""
                          fill
                          sizes="(max-width: 720px) 40vw, 170px"
                        />
                      </Link>
                      <div className={styles.spotlightBody}>
                        <h3>
                          <Link href={item.href}>{item.title}</Link>
                        </h3>
                        <p>{item.copy}</p>
                      </div>
                    </article>
                  ))}
                </div>

                <div className={styles.viewAllRow}>
                  <Link className={styles.readArrowLink} href="/lookbook">
                    View all <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.atelierBand} aria-labelledby="atelier-showcase-title">
          <div className={styles.wrap}>
            <div className={styles.atelierLayout}>
              <span className={`${styles.railLabel} ${styles.railLabelLight}`} aria-hidden="true">ATELIER</span>
              <div className={styles.atelierMain}>
                <div className={styles.atelierMedia}>
                  <Image
                    src="/assets/about/Luxury Rings and Timeless Elegance.png"
                    alt="OHIRAA fine gold and diamond rings"
                    fill
                    sizes="(max-width: 720px) 100vw, 760px"
                  />
                </div>
                <p className={styles.atelierKicker}>OHIRAA</p>
                <h2 id="atelier-showcase-title" className={styles.atelierTitle}>
                  Timeless Elegance. Forever Yours.
                </h2>
                <div className={styles.atelierStrip}>
                  <Link className={styles.atelierCard} href="/rings">
                    <span className={styles.atelierThumb}>
                      <Image src="/assets/categories/rings-poster.png" alt="" fill sizes="120px" />
                    </span>
                    <span>Fine Diamond &amp; 18K Gold Rings</span>
                  </Link>
                  <Link className={styles.atelierCard} href="/earrings">
                    <span className={styles.atelierThumb}>
                      <Image src="/assets/categories/earrings-poster.png" alt="" fill sizes="120px" />
                    </span>
                    <span>Sculptural Hoops &amp; Studs</span>
                  </Link>
                  <Link className={styles.atelierAction} href="/contact?topic=appointment">
                    <span>Book a private appointment</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
