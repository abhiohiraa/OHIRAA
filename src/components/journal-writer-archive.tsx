import type { ReactNode } from "react";
import { JournalCard } from "@/components/journal-card";
import type { JournalArticle } from "@/lib/journal-articles";
import styles from "./journal-writer-archive.module.css";

type WriterArticle = JournalArticle & { writerCategory: string };

export function JournalWriterArchive({
  articles,
  profile,
  authorName = "OHIRAA",
}: {
  articles: WriterArticle[];
  profile: ReactNode;
  authorName?: string;
}) {
  return (
    <>
      <div className={styles.authorPlacement}>{profile}</div>
      <section className={styles.archive} aria-labelledby="writer-articles-heading">
        <div className={styles.archiveHeading}>
          <h2 id="writer-articles-heading">Articles by {authorName}</h2>
          <span>{articles.length} {articles.length === 1 ? "story" : "stories"}</span>
        </div>
        <div className={styles.grid}>
          {articles.map((article) => (
            <JournalCard
              key={article.id}
              article={article}
              headingLevel="h3"
              variant="editorial"
              category={article.writerCategory}
              sizes="(max-width: 640px) 92vw, (max-width: 900px) 46vw, 365px"
            />
          ))}
        </div>
      </section>
    </>
  );
}
