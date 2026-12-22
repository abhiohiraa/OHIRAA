"use client";

import { useMemo, useState, type ReactNode } from "react";
import { JournalCard } from "@/components/journal-card";
import type { JournalArticle } from "@/lib/journal-articles";
import styles from "./journal-writer-archive.module.css";

type WriterArticle = JournalArticle & { writerCategory: string };

const categories = ["All stories", "Diamond craft", "Design perspective", "The OHIRAA house"];

export function JournalWriterArchive({ articles, profile }: { articles: WriterArticle[]; profile: ReactNode }) {
  const [activeCategory, setActiveCategory] = useState(categories[0]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const visibleArticles = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesCategory = activeCategory === categories[0] || article.writerCategory === activeCategory;
      const matchesQuery = !normalizedQuery || `${article.title} ${article.deck} ${article.writerCategory}`.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, articles, query]);

  return (
    <>
      <div className={styles.browse} aria-label="Filter writer articles">
        {categories.map((category, index) => (
          <button
            className={`${styles.categoryButton} ${index === 0 ? styles.allButton : ""} ${activeCategory === category ? styles.selectedButton : ""}`}
            type="button"
            aria-pressed={activeCategory === category}
            onClick={() => setActiveCategory(category)}
            key={category}
          >
            {category}
          </button>
        ))}
        <button
          className={styles.searchToggle}
          type="button"
          aria-label={searchOpen ? "Close article search" : "Search articles"}
          aria-expanded={searchOpen}
          aria-controls="writer-article-search"
          onClick={() => {
            setSearchOpen((open) => !open);
            if (searchOpen) setQuery("");
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
        </button>
      </div>
      {searchOpen && (
        <label className={styles.searchField} id="writer-article-search">
          <span>Search Blake’s articles</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search articles"
          />
        </label>
      )}
      <div className={styles.authorPlacement}>{profile}</div>
      <section className={styles.archive} aria-labelledby="writer-articles-heading">
        <div className={styles.archiveHeading}>
          <h2 id="writer-articles-heading">Articles by Blake</h2>
          <span aria-live="polite">{visibleArticles.length} {visibleArticles.length === 1 ? "story" : "stories"}</span>
        </div>
        {visibleArticles.length ? (
          <div className={styles.grid}>
            {visibleArticles.map((article) => (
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
        ) : (
          <p className={styles.empty}>No stories match that search. Try another title or browse all stories.</p>
        )}
      </section>
    </>
  );
}
