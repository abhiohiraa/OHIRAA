"use client";

import { useState, type ReactNode } from "react";
import styles from "./collection-seo-content.module.css";

export function CollectionReadMore({
  id,
  enabled,
  children,
}: {
  id: string;
  enabled: boolean;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);

  if (!enabled) {
    return <div className={styles.editorialBody}>{children}</div>;
  }

  return (
    <div className={styles.readMoreWrap}>
      <div
        id={id}
        className={`${styles.editorialBody} ${!expanded ? styles.editorialCollapsed : ""}`}
      >
        {children}
      </div>
      <div className={styles.readMoreAction}>
        <button
          type="button"
          className={styles.readMoreButton}
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? "Read Less" : "Read More"}
          <span
            className={`${styles.readMoreChevron} ${expanded ? styles.readMoreChevronOpen : ""}`}
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  );
}
