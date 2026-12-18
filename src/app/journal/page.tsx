import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Footer, Header } from "@/components/chrome";
import { journalArticles } from "@/lib/journal-articles";
import styles from "./journal.module.css";

export const metadata: Metadata = {
  title: "The OHIRAA Journal | Stories of Craft and Purpose",
  description: "Explore the diamond knowledge, perspective and purpose behind OHIRAA fine jewellery.",
};

export default function JournalPage() {
  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className={styles.wrap}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Journal</span>
          </nav>

          <section className={styles.hero} aria-labelledby="journal-title">
            <div className={styles.heroCopy}>
              <h1 id="journal-title">The OHIRAA Journal</h1>
              <p className={styles.motto}>Where Heritage Finds Its Horizon.</p>
              <p className={styles.lead}>
                A closer look at the diamond knowledge, perspective and purpose behind OHIRAA fine jewellery.
              </p>
              <Link className={styles.heroLink} href="#journey-beyond-brilliance">Explore the stories</Link>
            </div>
            <div className={styles.heroImage}>
              <Image
                src="/assets/appointment/appointment-feature.png"
                alt="Fine jewellery styled on a model’s hands"
                fill
                priority
                sizes="(max-width: 720px) 100vw, 48vw"
              />
            </div>
          </section>

          <nav className={styles.storyIndex} aria-label="Stories in this journal">
            {journalArticles.map((article) => (
              <a href={`#${article.id}`} key={article.id}>{article.title}</a>
            ))}
          </nav>

          <div className={styles.stories}>
            {journalArticles.map((article, index) => (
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
                  <h2>{article.title}</h2>
                  <p className={styles.deck}>{article.deck}</p>
                  {article.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </article>
            ))}
          </div>

          <section className={styles.closing}>
            <h2>Discover the OHIRAA story</h2>
            <Link href="/about-us">Meet OHIRAA</Link>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
