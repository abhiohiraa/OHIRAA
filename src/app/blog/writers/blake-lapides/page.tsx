import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Footer, Header } from "@/components/chrome";
import { BlogWriterArchive } from "@/components/blog-writer-archive";
import { getBlogArticle, blogArticles } from "@/lib/blog-articles";
import { blakeLapides, blogWriterCategories } from "@/lib/blog-writers";
import styles from "./writer-page.module.css";

const writerArticles = blogArticles.flatMap((article) => {
  const writerCategory = blogWriterCategories[article.id];
  if (!writerCategory) return [];
  const verifiedArticle = getBlogArticle(article.id);
  return verifiedArticle ? [{ ...verifiedArticle, writerCategory }] : [];
});

export const metadata: Metadata = {
  title: `All articles by ${blakeLapides.name} | The OHIRAA Blog`,
  description: `Read blog articles by ${blakeLapides.name}, covering diamond craftsmanship, design perspective, and the ideas behind OHIRAA fine jewellery.`,
};

export default function BlakeLapidesWriterPage() {
  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className={styles.wrap}>
          <nav className={`${styles.breadcrumb} site-breadcrumb`} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">›</span>
            <Link href="/blog">Blog</Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page">{blakeLapides.name}</span>
          </nav>

          <BlogWriterArchive
            articles={writerArticles}
            profile={(
              <section className={styles.profile} aria-labelledby="writer-name">
                <Image
                  className={styles.portrait}
                  src={blakeLapides.image}
                  alt={blakeLapides.imageAlt}
                  width={112}
                  height={112}
                  priority
                />
                <div className={styles.profileCopy}>
                  <h1 id="writer-name">{blakeLapides.name}</h1>
                  <p className={styles.role}>{blakeLapides.role}</p>
                  <p className={styles.bio}>{blakeLapides.bio}</p>
                </div>
              </section>
            )}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
