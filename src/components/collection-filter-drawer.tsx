"use client";

import { type KeyboardEvent, useEffect, useRef } from "react";
import styles from "./product-pages.module.css";

type FilterOption = { label: string; value: string };
type FilterAttributeGroup = { title: string; options: string[]; inputType?: "checkbox" | "radio" };

type CollectionFilterDrawerProps = {
  open: boolean;
  collectionName: string;
  categories: string[];
  priceFilters: FilterOption[];
  attributeGroups?: FilterAttributeGroup[];
  category: string;
  priceFilter: string;
  onCategoryChange: (value: string) => void;
  onPriceChange: (value: string) => void;
  onApply: () => void;
  onClose: () => void;
};

export function CollectionFilterDrawer({
  open,
  collectionName,
  categories,
  priceFilters,
  attributeGroups = [],
  category,
  priceFilter,
  onCategoryChange,
  onPriceChange,
  onApply,
  onClose,
}: CollectionFilterDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [open]);

  if (!open) return null;

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
      return;
    }

    if (event.key !== "Tab") return;
    const focusable = event.currentTarget.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div
      className={styles.filterBackdrop}
      id="collection-filter-panel"
      role="dialog"
      aria-modal="true"
      aria-labelledby="collection-filter-title"
      onKeyDown={handleKeyDown}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className={styles.filterPanel}>
        <header className={styles.filterHeader}>
          <div>
            <p className={styles.filterEyebrow}>{collectionName} Collection</p>
            <h2 id="collection-filter-title">Filters</h2>
          </div>
          <button ref={closeButtonRef} className={styles.filterClose} type="button" onClick={onClose} aria-label="Close filters">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div className={styles.filterBody}>
          <fieldset className={styles.filterGroup}>
            <legend>Sub Category</legend>
            {categories.map((item) => (
              <label className={styles.filterOption} key={item}>
                <input type="radio" name="collection-category" value={item} checked={category === item} onChange={() => onCategoryChange(item)} />
                <span>{item}</span>
              </label>
            ))}
          </fieldset>

          <fieldset className={styles.filterGroup}>
            <legend>Price</legend>
            {priceFilters.map((item) => (
              <label className={styles.filterOption} key={item.value}>
                <input type="radio" name="collection-price" value={item.value} checked={priceFilter === item.value} onChange={() => onPriceChange(item.value)} />
                <span>{item.label}</span>
              </label>
            ))}
          </fieldset>

          {attributeGroups.length > 0 && <>
            <p className={styles.filterAvailabilityNote}>More product details are needed to make these filters available.</p>
            {attributeGroups.map((group) => {
              const inputType = group.inputType ?? "checkbox";
              const fieldName = inputType === "radio" ? `collection-attr-${group.title.toLowerCase().replace(/\s+/g, "-")}` : undefined;
              return (
                <fieldset className={`${styles.filterGroup} ${styles.filterGroupUnavailable}`} key={group.title} disabled>
                  <legend>{group.title}</legend>
                  {group.options.map((item) => (
                    <label className={styles.filterOption} key={item}>
                      <input type={inputType} name={fieldName} value={item} />
                      <span>{item}</span>
                    </label>
                  ))}
                </fieldset>
              );
            })}
          </>}
        </div>

        <footer className={styles.filterFooter}>
          <button
            className={styles.filterReset}
            type="button"
            onClick={() => {
              onCategoryChange("All");
              onPriceChange("all");
            }}
          >
            Reset
          </button>
          <button className={styles.filterApply} type="button" onClick={onApply}>Apply filters</button>
        </footer>
      </section>
    </div>
  );
}
