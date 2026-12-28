import Image from "next/image";
import Link from "next/link";
import type { JournalArticle } from "@/lib/journal-articles";
import styles from "./journal-card.module.css";

/** Reusable editorial blog card shared across the homepage, /journal, and /journal/[slug]. */
export function JournalCard({
  article,
  headingLevel = "h3",
  sizes = "(max-width: 640px) 92vw, (max-width: 900px) 30vw, 390px",
  variant = "default",
  category,
}: {
  article: Pick<JournalArticle, "id" | "title" | "deck" | "image">;
  headingLevel?: "h2" | "h3";
  sizes?: string;
  variant?: "default" | "editorial";
  category?: string;
}) {
  const Heading = headingLevel;
  const href = `/journal/${article.id}`;
  const isContain = article.id === "journey-beyond-brilliance";

  return (
    <article className={`${styles.card} ${variant === "editorial" ? styles.editorialCard : ""}`}>
      <Link
        href={href}
        className={`${styles.media} ${isContain ? styles.mediaContain : ""}`}
        tabIndex={-1}
        aria-hidden="true"
      >
        <Image src={article.image} alt="" fill sizes={sizes} />
        {variant === "editorial" && category && <span className={styles.categoryTag}>{category}</span>}
      </Link>
      <div className={`${styles.body} ${variant === "editorial" ? styles.editorialBody : ""}`}>
        <Heading>
          <Link href={href}>{article.title}</Link>
        </Heading>
        <p>{article.deck}</p>
        <Link
          className={styles.readMore}
          href={href}
          aria-label={`Read more about ${article.title}`}
        >
          Read More
        </Link>
      </div>
    </article>
  );
}
