"use client";

import { useEffect, useState } from "react";
import styles from "./journal-detail.module.css";

export type JournalContentsItem = { id: string; label: string };

export function JournalContents({ items }: { items: JournalContentsItem[] }) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");

  useEffect(() => {
    let frame = 0;
    const updateActiveSection = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const marker = 190;
        let current = items[0]?.id ?? "";
        for (const item of items) {
          const section = document.getElementById(item.id);
          if (section && section.getBoundingClientRect().top <= marker) current = item.id;
          else if (section) break;
        }
        setActiveId(current);
      });
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, [items]);

  return (
    <nav className={styles.contentsCard} aria-label="Table of Contents">
      <h2>Table of Contents</h2>
      <ol>
        {items.map((item, index) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className={activeId === item.id ? styles.contentsLinkActive : undefined}
              aria-current={activeId === item.id ? "location" : undefined}
              onClick={(event) => {
                event.preventDefault();
                setActiveId(item.id);
                document.getElementById(item.id)?.scrollIntoView({
                  behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
                  block: "start",
                });
                window.history.replaceState(null, "", `#${item.id}`);
              }}
            >
              <span className={styles.contentsNumber}>{String(index + 1).padStart(2, "0")}</span>
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
