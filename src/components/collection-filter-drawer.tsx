"use client";

import { type KeyboardEvent, useEffect, useRef } from "react";
import type { CollectionProduct } from "@/lib/collection-catalogs";
import {
  countProductsForOption,
  isPriceRangeActive,
  type PriceRangeValue,
  type ResolvedFilterGroup,
} from "@/lib/filter-config";
import { DiamondShapeIcon, GemstoneIcon, PriceRangeSlider } from "./filter-visuals";
import styles from "./product-pages.module.css";

type CollectionFilterDrawerProps = {
  open: boolean;
  collectionName: string;
  activeCategoryLabel?: string;
  resolvedFilterGroups: ResolvedFilterGroup[];
  scopedProducts: CollectionProduct[];
  isCurated?: boolean;
  selectedAttributes: Record<string, string[]>;
  priceBounds: PriceRangeValue;
  priceRange: PriceRangeValue;
  matchingCount: number;
  resultNoun?: string;
  onAttributeToggle: (groupKey: string, value: string) => void;
  onPriceRangeChange: (next: PriceRangeValue) => void;
  onClearGroup: (groupKey: string) => void;
  onReset: () => void;
  onApply: () => void;
  onClose: () => void;
};

export function CollectionFilterDrawer({
  open,
  collectionName,
  activeCategoryLabel,
  resolvedFilterGroups,
  scopedProducts,
  isCurated = false,
  selectedAttributes,
  priceBounds,
  priceRange,
  matchingCount,
  resultNoun = "pieces",
  onAttributeToggle,
  onPriceRangeChange,
  onClearGroup,
  onReset,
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
      'button:not([disabled]), input:not([disabled]), summary, a[href], [tabindex]:not([tabindex="-1"])',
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

  const priceModified = isPriceRangeActive(priceRange, priceBounds);

  const renderGroup = (group: ResolvedFilterGroup) => {
    const isPrice = group.dataType === "price_range";
    const selectedValues = selectedAttributes[group.key] ?? [];
    const selectedCount = isPrice ? (priceModified ? 1 : 0) : selectedValues.length;
    const defaultOpen =
      group.key === "subCategory" ||
      group.key === "price" ||
      group.key === "metalColor" ||
      group.key === "diamondShape" ||
      selectedCount > 0;

    return (
      <details className={styles.filterAccordion} key={group.key} open={defaultOpen}>
        <summary className={styles.filterAccordionSummary}>
          <span className={styles.filterSummaryLabel}>
            {group.title}
            {selectedCount > 0 && !isPrice && (
              <span className={styles.filterGroupCount}> ({selectedCount})</span>
            )}
            {isPrice && priceModified && (
              <span className={styles.filterGroupCount}> (1)</span>
            )}
          </span>
          <span className={styles.filterAccordionIcon} aria-hidden="true" />
        </summary>
        <div className={styles.filterAccordionBody}>
          {isPrice ? (
            <>
              {priceModified && (
                <button
                  type="button"
                  className={styles.filterGroupClear}
                  onClick={() => onPriceRangeChange(priceBounds)}
                >
                  Reset Price
                </button>
              )}
              <PriceRangeSlider
                bounds={priceBounds}
                value={priceRange}
                onChange={onPriceRangeChange}
              />
            </>
          ) : (
            <>
              {selectedCount > 0 && (
                <button
                  type="button"
                  className={styles.filterGroupClear}
                  onClick={() => onClearGroup(group.key)}
                >
                  Clear {group.title}
                </button>
              )}

              {group.displayStyle === "shape-grid" || group.displayStyle === "gemstone-grid" ? (
                <fieldset className={styles.filterVisualGrid}>
                  <legend className="sr-only">{group.title}</legend>
                  {group.options.map((opt) => {
                    const checked = selectedValues.includes(opt.value);
                    const count = countProductsForOption(scopedProducts, group, opt.value, { isCurated });
                    return (
                      <label
                        className={`${styles.filterVisualTile} ${checked ? styles.filterVisualTileActive : ""}`}
                        key={opt.value}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          value={opt.value}
                          checked={checked}
                          onChange={() => onAttributeToggle(group.key, opt.value)}
                        />
                        <span className={styles.filterVisualIcon}>
                          {group.displayStyle === "shape-grid" ? (
                            <DiamondShapeIcon shape={opt.value} />
                          ) : (
                            <GemstoneIcon gem={opt.value} />
                          )}
                        </span>
                        <span className={styles.filterVisualName}>{opt.label}</span>
                        <span className={styles.filterVisualCount}>{count}</span>
                      </label>
                    );
                  })}
                </fieldset>
              ) : group.displayStyle === "pill-grid" ? (
                <fieldset className={styles.filterPillGrid}>
                  <legend className="sr-only">{group.title}</legend>
                  {group.options.map((opt) => {
                    const checked = selectedValues.includes(opt.value);
                    const count = countProductsForOption(scopedProducts, group, opt.value, { isCurated });
                    return (
                      <label
                        className={`${styles.filterPillOption} ${checked ? styles.filterPillOptionActive : ""}`}
                        key={opt.value}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          value={opt.value}
                          checked={checked}
                          onChange={() => onAttributeToggle(group.key, opt.value)}
                        />
                        <span>{opt.label}</span>
                        <span className={styles.filterPillCount}>{count}</span>
                      </label>
                    );
                  })}
                </fieldset>
              ) : (
                <fieldset className={styles.filterAccordionFields}>
                  <legend className="sr-only">{group.title}</legend>
                  {group.options.map((opt) => {
                    const checked = selectedValues.includes(opt.value);
                    const count = countProductsForOption(scopedProducts, group, opt.value, { isCurated });
                    return (
                      <label className={styles.filterOption} key={opt.value}>
                        <input
                          type="checkbox"
                          value={opt.value}
                          checked={checked}
                          onChange={() => onAttributeToggle(group.key, opt.value)}
                        />
                        {group.displayStyle === "swatch-list" && opt.swatch && (
                          <span
                            className={styles.filterSwatchDot}
                            style={{ backgroundColor: opt.swatch }}
                            aria-hidden="true"
                          />
                        )}
                        <span className={styles.filterOptionLabel}>{opt.label}</span>
                        <span className={styles.filterOptionCount}>{count}</span>
                      </label>
                    );
                  })}
                </fieldset>
              )}
            </>
          )}
        </div>
      </details>
    );
  };

  const applyLabel = `Show ${matchingCount} ${matchingCount === 1 ? resultNoun.replace(/s$/, "") : resultNoun}`;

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
            <p className={styles.filterEyebrow}>
              {activeCategoryLabel && activeCategoryLabel !== "All"
                ? `${collectionName} · ${activeCategoryLabel}`
                : `${collectionName} Collection`}
            </p>
            <h2 id="collection-filter-title">Filters</h2>
          </div>
          <button ref={closeButtonRef} className={styles.filterClose} type="button" onClick={onClose} aria-label="Close filters">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div className={styles.filterBody}>
          {resolvedFilterGroups.map(renderGroup)}
        </div>

        <footer className={styles.filterFooter}>
          <button className={styles.filterReset} type="button" onClick={onReset}>
            Reset
          </button>
          <button className={styles.filterApply} type="button" onClick={onApply}>
            {applyLabel}
          </button>
        </footer>
      </section>
    </div>
  );
}
