import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Footer, Header } from "@/components/chrome";
import { JournalWriterArchive } from "@/components/journal-writer-archive";
import { getJournalArticle, journalArticles } from "@/lib/journal-articles";
import { blakeLapides, journalWriterCategories } from "@/lib/journal-writers";
import styles from "./writer-page.module.css";

const writerArticles = journalArticles.flatMap((article) => {
  const writerCategory = journalWriterCategories[article.id];
  if (!writerCategory) return [];
  const verifiedArticle = getJournalArticle(article.id);
  return verifiedArticle ? [{ ...verifiedArticle, writerCategory }] : [];
});

export const metadata: Metadata = {
  title: `All articles by ${blakeLapides.name} | The OHIRAA Journal`,
  description: `Read journal articles by ${blakeLapides.name}, covering diamond craftsmanship, design perspective, and the ideas behind OHIRAA fine jewellery.`,
};

export default function BlakeLapidesWriterPage() {
  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className={styles.wrap}>
          <nav className={`${styles.breadcrumb} site-breadcrumb`} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/journal">Journal</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{blakeLapides.name}</span>
          </nav>

          <header className={styles.intro}>
            <h1>Jewellery Education, Craft, and Stories</h1>
            <p>The people and ideas behind the OHIRAA Journal</p>
          </header>

          <JournalWriterArchive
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
                  <h2 id="writer-name">{blakeLapides.name}</h2>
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
