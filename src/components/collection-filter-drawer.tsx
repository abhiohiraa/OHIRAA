"use client";

import { type KeyboardEvent, useEffect, useRef } from "react";
import type { CollectionAttributeGroup } from "@/lib/collection-catalogs";
import { countProductsForOption, type ResolvedFilterGroup } from "@/lib/filter-config";
import type { CollectionProduct } from "@/lib/collection-catalogs";
import styles from "./product-pages.module.css";

type FilterOption = { label: string; value: string };

type CollectionFilterDrawerProps = {
  open: boolean;
  collectionName: string;
  categories: string[];
  /** Legacy price radios (used when resolvedFilterGroups is not active, e.g. For Him). */
  priceFilters?: FilterOption[];
  /** Legacy attribute groups (used when resolvedFilterGroups is not active). */
  attributeGroups?: CollectionAttributeGroup[];
  /** Dynamic inheritance-based filter groups from Excel/DB configuration. */
  resolvedFilterGroups?: ResolvedFilterGroup[];
  /** Products scoped to the draft category/subcategory for live option counts. */
  scopedProducts?: CollectionProduct[];
  category: string;
  priceFilter: string;
  selectedAttributes: Record<string, string[]>;
  matchingCount?: number;
  resultNoun?: string;
  onCategoryChange: (value: string) => void;
  onPriceChange: (value: string) => void;
  onAttributeToggle: (groupKey: string, value: string, inputType: "checkbox" | "radio") => void;
  onClearGroup: (groupKey: string) => void;
  onReset: () => void;
  onApply: () => void;
  onClose: () => void;
};

export function CollectionFilterDrawer({
  open,
  collectionName,
  categories,
  priceFilters = [],
  attributeGroups = [],
  resolvedFilterGroups,
  scopedProducts = [],
  category,
  priceFilter,
  selectedAttributes,
  matchingCount,
  resultNoun = "pieces",
  onCategoryChange,
  onPriceChange,
  onAttributeToggle,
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

  const useDynamicGroups = Boolean(resolvedFilterGroups && resolvedFilterGroups.length > 0);
  const isSubcategoryPage = category !== "All";
  const parentGroups = useDynamicGroups
    ? resolvedFilterGroups!.filter((group) => group.source === "category")
    : [];
  const subcategoryGroups = useDynamicGroups
    ? resolvedFilterGroups!.filter((group) => group.source === "subcategory")
    : [];

  const renderDynamicGroup = (group: ResolvedFilterGroup, defaultOpen: boolean) => {
    const selectedValues = selectedAttributes[group.key] ?? [];
    const selectedCount = selectedValues.length;
    const shouldOpen = defaultOpen || selectedCount > 0;

    return (
      <details className={styles.filterAccordion} key={group.key} open={shouldOpen}>
        <summary className={styles.filterAccordionSummary}>
          <span>
            {group.title}
            {selectedCount > 0 && <span className={styles.filterGroupCount}> ({selectedCount})</span>}
          </span>
        </summary>
        <div className={styles.filterAccordionBody}>
          {selectedCount > 0 && (
            <button
              type="button"
              className={styles.filterGroupClear}
              onClick={() => onClearGroup(group.key)}
            >
              Clear {group.title}
            </button>
          )}
          <fieldset className={styles.filterAccordionFields}>
            <legend className="sr-only">{group.title}</legend>
            {group.options.map((opt) => {
              const checked = selectedValues.includes(opt.value);
              const count = scopedProducts.length > 0
                ? countProductsForOption(scopedProducts, group, opt.value)
                : undefined;
              return (
                <label className={styles.filterOption} key={opt.value}>
                  <input
                    type="checkbox"
                    value={opt.value}
                    checked={checked}
                    onChange={() => onAttributeToggle(group.key, opt.value, "checkbox")}
                  />
                  <span className={styles.filterOptionLabel}>{opt.label}</span>
                  {count !== undefined && (
                    <span className={styles.filterOptionCount}>{count}</span>
                  )}
                </label>
              );
            })}
          </fieldset>
        </div>
      </details>
    );
  };

  const applyLabel =
    typeof matchingCount === "number"
      ? `Show ${matchingCount} ${matchingCount === 1 ? resultNoun.replace(/s$/, "") : resultNoun}`
      : "Apply filters";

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
              {category !== "All" ? `${collectionName} · ${category}` : `${collectionName} Collection`}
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
          {!isSubcategoryPage && (
            <details className={styles.filterAccordion} open>
              <summary className={styles.filterAccordionSummary}>
                <span>Sub Category</span>
              </summary>
              <div className={styles.filterAccordionBody}>
                <fieldset className={styles.filterAccordionFields}>
                  <legend className="sr-only">Sub Category</legend>
                  {categories.map((item) => (
                    <label className={styles.filterOption} key={item}>
                      <input
                        type="radio"
                        name="collection-category"
                        value={item}
                        checked={category === item}
                        onChange={() => onCategoryChange(item)}
                      />
                      <span className={styles.filterOptionLabel}>{item}</span>
                    </label>
                  ))}
                </fieldset>
              </div>
            </details>
          )}

          {useDynamicGroups ? (
            <>
              {subcategoryGroups.length > 0 && (
                <>
                  <p className={styles.filterSectionLabel}>{category} Filters</p>
                  {subcategoryGroups.map((group) => renderDynamicGroup(group, true))}
                </>
              )}
              {parentGroups.length > 0 && (
                <>
                  {subcategoryGroups.length > 0 && (
                    <p className={styles.filterSectionLabel}>{collectionName} Filters</p>
                  )}
                  {parentGroups.map((group, idx) =>
                    renderDynamicGroup(group, subcategoryGroups.length === 0 && idx < 2),
                  )}
                </>
              )}
            </>
          ) : (
            <>
              {priceFilters.length > 0 && (
                <fieldset className={styles.filterGroup}>
                  <legend>Price</legend>
                  {priceFilters.map((item) => (
                    <label className={styles.filterOption} key={item.value}>
                      <input
                        type="radio"
                        name="collection-price"
                        value={item.value}
                        checked={priceFilter === item.value}
                        onChange={() => onPriceChange(item.value)}
                      />
                      <span className={styles.filterOptionLabel}>{item.label}</span>
                    </label>
                  ))}
                </fieldset>
              )}

              {attributeGroups.map((group) => {
                const inputType = group.inputType ?? "checkbox";
                const fieldName = inputType === "radio" ? `collection-attr-${group.key}` : undefined;
                const selectedValues = selectedAttributes[group.key] ?? [];
                return (
                  <fieldset className={styles.filterGroup} key={group.key}>
                    <legend>{group.title}</legend>
                    {group.options.map((item) => (
                      <label className={styles.filterOption} key={item}>
                        <input
                          type={inputType}
                          name={fieldName}
                          value={item}
                          checked={selectedValues.includes(item)}
                          onChange={() => onAttributeToggle(group.key, item, inputType)}
                        />
                        <span className={styles.filterOptionLabel}>{item}</span>
                      </label>
                    ))}
                  </fieldset>
                );
              })}
            </>
          )}
        </div>

        <footer className={styles.filterFooter}>
          <button
            className={styles.filterReset}
            type="button"
            onClick={onReset}
          >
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
