import type { LookbookCollectionCopy } from "@/lib/lookbook-collections";
import styles from "./lookbook-story.module.css";

export function LookbookStorySection({ collection }: { collection: LookbookCollectionCopy }) {
  const headingId = `${collection.slug}-story-title`;
  const isThreeColumn = collection.stanzas.length === 3;

  return (
    <section className={styles.story} aria-labelledby={headingId}>
      <div className={styles.headingRow}>
        <span className={styles.rule} aria-hidden="true" />
        <h2 id={headingId} className={styles.heading}>{collection.storyHeading}</h2>
        <span className={styles.rule} aria-hidden="true" />
      </div>
      <p className={styles.tagline}>{collection.tagline}</p>
      <div className={`${styles.stanzas} ${isThreeColumn ? styles.stanzasThree : ""}`}>
        {collection.stanzas.map((stanza, index) => (
          <p className={styles.stanza} key={index}>
            {stanza.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>
        ))}
      </div>
      {collection.slug !== "bloom" && (
        <div className={styles.closing}>
          <p>
            <span>{collection.closingCouplet[0]}</span>
            <span>{collection.closingCouplet[1]}</span>
          </p>
          <span className={styles.ornament} aria-hidden="true">◇</span>
        </div>
      )}
    </section>
  );
}
