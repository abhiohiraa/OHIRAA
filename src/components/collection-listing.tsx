"use client";

import Link from "next/link";
import { useCallback, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import type {
  CollectionPosterConfig,
  CollectionProduct,
  CollectionSlug,
} from "@/lib/collection-catalogs";
import { resolveCategoryFromParam, slugifyCategory } from "@/lib/collection-catalogs";
import {
  computePriceBounds,
  countActiveFilterSelections,
  formatCurrencyExact,
  isPriceRangeActive,
  parseFilterSearchParams,
  productMatchesAllFilters,
  resolveFiltersForCollection,
  type PriceRangeValue,
} from "@/lib/filter-config";
import {
  getCategoryHref,
  getCategoryOrSubcategoryHref,
  getProductHref,
  getSubcategoryLabel,
} from "@/lib/subcategory-routes";
import { CollectionFilterDrawer } from "./collection-filter-drawer";
import { CollectionGridPoster, CollectionHeroPoster } from "./collection-hero-poster";
import { CollectionSeoContent } from "./collection-seo-content";
import { PolicySummarySection } from "./policy-summary-section";
import { StorefrontProductCard } from "./storefront-product-card";
import { ThemedSelect, type SelectOption } from "./themed-select";
import type { PublicCollectionSeoPayload } from "@/lib/collection-seo/types";
import styles from "./product-pages.module.css";

const sortOptions: SelectOption[] = [
  { value: "featured", label: "Sort by" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "name", label: "Name: A to Z" },
];

export type CollectionListingProps = {
  collectionSlug: CollectionSlug;
  collectionName: string;
  wishlistPrefix: string;
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    meta: string;
    imageSrc: string;
    imageAlt: string;
  };
  categories: string[];
  products: CollectionProduct[];
  searchPlaceholder: string;
  emptyNoun: string;
  posters: CollectionPosterConfig[];
  initialCategory?: string;
  curatedPath?: string;
  customHero?: ReactNode;
  seo?: PublicCollectionSeoPayload | null;
};

function productMatchesCategory(
  product: CollectionProduct,
  collectionSlug: CollectionSlug,
  targetCategory: string,
  curatedPath?: string,
) {
  if (targetCategory === "All") return true;
  if (curatedPath) {
    return (product.primaryCategory ?? product.collectionSlug) === slugifyCategory(targetCategory);
  }
  if (product.category === targetCategory) return true;
  return Boolean(
    product.additionalCategories?.some(
      (extra) =>
        extra.category === collectionSlug &&
        (!extra.subcategory ||
          getSubcategoryLabel(collectionSlug, extra.subcategory) === targetCategory),
    ),
  );
}

function normalizeSortValue(value: string | null): string {
  if (!value) return "featured";
  const lower = value.toLowerCase();
  if (lower === "price-asc" || lower === "price-low") return "price-low";
  if (lower === "price-desc" || lower === "price-high") return "price-high";
  if (lower === "name" || lower === "name-asc") return "name";
  return "featured";
}

function toUrlSortValue(sort: string): string | null {
  if (sort === "featured") return null;
  if (sort === "price-low") return "price-asc";
  if (sort === "price-high") return "price-desc";
  return sort;
}

const URL_QUERY_CHANGE_EVENT = "ohiraa-query-change";

function subscribeToLocationSearch(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener(URL_QUERY_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(URL_QUERY_CHANGE_EVENT, callback);
  };
}

function getLocationSearchSnapshot() {
  return window.location.search;
}

function getServerLocationSearchSnapshot() {
  return "";
}

export function CollectionListing({
  collectionSlug,
  collectionName,
  wishlistPrefix,
  hero,
  categories,
  products,
  searchPlaceholder,
  emptyNoun,
  posters,
  initialCategory,
  curatedPath,
  customHero,
  seo,
}: CollectionListingProps) {
  const isCurated = Boolean(curatedPath);

  const category = useMemo(
    () => resolveCategoryFromParam(categories, initialCategory),
    [categories, initialCategory],
  );
  const isSubcategoryPage = category !== "All";

  const scopedProducts = useMemo(
    () => products.filter((product) => productMatchesCategory(product, collectionSlug, category, curatedPath)),
    [products, collectionSlug, category, curatedPath],
  );

  const priceBounds = useMemo(() => computePriceBounds(scopedProducts), [scopedProducts]);

  // Exact shortlisted filter groups from Filter Attribute final.xlsx
  const resolvedFilterGroups = useMemo(
    () =>
      resolveFiltersForCollection(collectionSlug, {
        isCurated,
        isSubcategoryPage,
        fallbackCategories: categories,
      }),
    [collectionSlug, isCurated, isSubcategoryPage, categories],
  );

  const locationSearch = useSyncExternalStore(
    subscribeToLocationSearch,
    getLocationSearchSnapshot,
    getServerLocationSearchSnapshot,
  );

  const { search, sort, selectedAttributes, priceRange } = useMemo(() => {
    const params = new URLSearchParams(locationSearch);
    const urlSort = normalizeSortValue(params.get("sort"));
    const urlQuery = params.get("q") ?? "";
    const parsed = parseFilterSearchParams(locationSearch, resolvedFilterGroups, priceBounds);
    return {
      search: urlQuery,
      sort: urlSort,
      selectedAttributes: parsed.selectedAttributes,
      priceRange: parsed.priceRange,
    };
  }, [locationSearch, resolvedFilterGroups, priceBounds]);

  const activePriceRange = priceRange ?? priceBounds;

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draftAttributes, setDraftAttributes] = useState<Record<string, string[]>>(selectedAttributes);
  const [draftPriceRange, setDraftPriceRange] = useState<PriceRangeValue>(activePriceRange);

  const buildFilterQuery = useCallback(
    (
      nextSort: string,
      nextSearch: string,
      nextAttributes: Record<string, string[]>,
      nextPriceRange: PriceRangeValue | null,
    ) => {
      const params = new URLSearchParams();

      const sortParam = toUrlSortValue(nextSort);
      if (sortParam) params.set("sort", sortParam);
      if (nextSearch.trim().length > 0) params.set("q", nextSearch);

      for (const group of resolvedFilterGroups) {
        if (group.dataType === "price_range") continue;
        const valid = new Set(group.options.map((o) => o.value));
        const vals = (nextAttributes[group.key] ?? []).filter((v) => valid.has(v));
        if (vals.length > 0) params.set(group.key, vals.join(","));
      }

      if (isPriceRangeActive(nextPriceRange, priceBounds) && nextPriceRange) {
        if (nextPriceRange.min > priceBounds.min) params.set("minPrice", String(nextPriceRange.min));
        if (nextPriceRange.max < priceBounds.max) params.set("maxPrice", String(nextPriceRange.max));
      }

      const qs = params.toString();
      return qs ? `?${qs}` : "";
    },
    [resolvedFilterGroups, priceBounds],
  );

  const syncQueryInUrl = useCallback(
    (
      nextSort: string,
      nextSearch: string,
      nextAttributes: Record<string, string[]>,
      nextPriceRange: PriceRangeValue | null,
    ) => {
      const qs = buildFilterQuery(nextSort, nextSearch, nextAttributes, nextPriceRange);
      const nextUrl = `${window.location.pathname}${qs}`;
      window.history.replaceState(null, "", nextUrl);
      window.dispatchEvent(new Event(URL_QUERY_CHANGE_EVENT));
    },
    [buildFilterQuery],
  );

  const handleAttributeToggle = useCallback((groupKey: string, value: string) => {
    setDraftAttributes((current) => {
      const existing = current[groupKey] ?? [];
      const nextValues = existing.includes(value)
        ? existing.filter((item) => item !== value)
        : [...existing, value];
      if (nextValues.length === 0) {
        const copy = { ...current };
        delete copy[groupKey];
        return copy;
      }
      return { ...current, [groupKey]: nextValues };
    });
  }, []);

  const handleClearDraftGroup = useCallback((groupKey: string) => {
    setDraftAttributes((current) => {
      const copy = { ...current };
      delete copy[groupKey];
      return copy;
    });
  }, []);

  const searchScopedProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return scopedProducts;
    return scopedProducts.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query),
    );
  }, [scopedProducts, search]);

  const draftMatchingCount = useMemo(
    () =>
      searchScopedProducts.filter((product) =>
        productMatchesAllFilters(
          product,
          resolvedFilterGroups,
          draftAttributes,
          draftPriceRange,
          priceBounds,
          { isCurated },
        ),
      ).length,
    [searchScopedProducts, resolvedFilterGroups, draftAttributes, draftPriceRange, priceBounds, isCurated],
  );

  const filtered = useMemo(() => {
    const result = searchScopedProducts.filter((product) =>
      productMatchesAllFilters(
        product,
        resolvedFilterGroups,
        selectedAttributes,
        priceRange,
        priceBounds,
        { isCurated },
      ),
    );
    if (sort === "price-low") result.sort((a, b) => a.price - b.price);
    if (sort === "price-high") result.sort((a, b) => b.price - a.price);
    if (sort === "name") result.sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [searchScopedProducts, resolvedFilterGroups, selectedAttributes, priceRange, priceBounds, isCurated, sort]);

  const activeFilterCount = countActiveFilterSelections(selectedAttributes, priceRange, priceBounds);

  const activeChips = useMemo(() => {
    const chips: { key: string; groupKey: string; groupTitle: string; value: string; label: string; isPrice?: boolean }[] = [];
    for (const group of resolvedFilterGroups) {
      if (group.dataType === "price_range") {
        if (isPriceRangeActive(priceRange, priceBounds) && priceRange) {
          chips.push({
            key: "price:range",
            groupKey: "price",
            groupTitle: "Price",
            value: "range",
            label: `${formatCurrencyExact(priceRange.min)} – ${formatCurrencyExact(priceRange.max)}`,
            isPrice: true,
          });
        }
        continue;
      }
      const selected = selectedAttributes[group.key] ?? [];
      for (const val of selected) {
        const opt = group.options.find((o) => o.value === val);
        if (!opt) continue;
        chips.push({
          key: `${group.key}:${val}`,
          groupKey: group.key,
          groupTitle: group.title,
          value: val,
          label: opt.label,
        });
      }
    }
    return chips;
  }, [resolvedFilterGroups, selectedAttributes, priceRange, priceBounds]);

  const handleRemoveChip = useCallback(
    (chip: (typeof activeChips)[number]) => {
      if (chip.isPrice) {
        syncQueryInUrl(sort, search, selectedAttributes, null);
        return;
      }
      const existing = selectedAttributes[chip.groupKey] ?? [];
      const nextValues = existing.filter((v) => v !== chip.value);
      const nextAttributes = { ...selectedAttributes };
      if (nextValues.length > 0) nextAttributes[chip.groupKey] = nextValues;
      else delete nextAttributes[chip.groupKey];
      syncQueryInUrl(sort, search, nextAttributes, priceRange);
    },
    [selectedAttributes, sort, search, priceRange, syncQueryInUrl],
  );

  const handleClearAll = useCallback(() => {
    syncQueryInUrl(sort, "", {}, null);
  }, [sort, syncQueryInUrl]);

  const showFirstPoster =
    Boolean(posters[0]) &&
    category === "All" &&
    !search.trim() &&
    activeFilterCount === 0 &&
    filtered.length >= 8;
  const showSecondPoster =
    Boolean(posters[1]) &&
    category === "All" &&
    !search.trim() &&
    activeFilterCount === 0 &&
    filtered.length >= 12;

  const renderCard = (product: CollectionProduct, index: number) => {
    const href = getProductHref(product.slug);
    const image =
      /^https?:\/\//i.test(product.image) || product.image.startsWith("/")
        ? product.image
        : `/assets/${product.image}`;
    return (
      <StorefrontProductCard
        key={product.slug}
        product={{
          id: product.slug,
          name: product.name,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          image,
          href,
          studio: product.studio,
        }}
        wishlistPrefix={wishlistPrefix}
        priority={index < 4}
      />
    );
  };

  return (
    <main className={`${styles.page} ${styles.collectionPage}`}>
      {customHero ? (
        customHero
      ) : (
        <>
          <CollectionHeroPoster
            eyebrow={hero.eyebrow}
            title={category === "All" ? hero.title : category}
            subtitle={category === "All" ? hero.subtitle : `Discover the OHIRAA best selling ${category.toLowerCase()} collection, selected for timeless elegance.`}
            meta={hero.meta}
            imageSrc={hero.imageSrc}
            imageAlt={hero.imageAlt}
          />

          <div className={styles.collectionSubHeader}>
            <div className={styles.collectionTitleRow}>
              <nav className={`${styles.breadcrumb} site-breadcrumb`} aria-label="Breadcrumb">
                <Link href="/">Home</Link>
                <span>›</span>
                <Link href={curatedPath ?? getCategoryHref(collectionSlug)}>{collectionName}</Link>
                {category !== "All" && <><span>›</span><span aria-current="page">{category}</span></>}
              </nav>
            </div>
            {seo?.shortDescription && (
              <p className={styles.collectionIntro}>{seo.shortDescription}</p>
            )}
          </div>
        </>
      )}

      {customHero && seo?.shortDescription && (
        <p className={`${styles.collectionIntro} ${styles.collectionIntroCentered}`}>
          {seo.shortDescription}
        </p>
      )}

      <nav className={styles.categoryPills} aria-label={`Filter ${collectionName.toLowerCase()} by category`}>
        {categories
          .filter((item) => category === "All" || item !== category)
          .map((item) => (
            <Link
              key={item}
              className={category === item ? styles.activePill : ""}
              href={curatedPath ? (item === "All" ? curatedPath : `${curatedPath}/${slugifyCategory(item)}`) : getCategoryOrSubcategoryHref(collectionSlug, item)}
              aria-current={category === item ? "page" : undefined}
            >
              {item}
            </Link>
          ))}
      </nav>

      <div className={styles.toolbar}>
        <button
          type="button"
          className={styles.filtersTrigger}
          aria-expanded={filtersOpen}
          aria-controls="collection-filter-panel"
          onClick={() => {
            setDraftAttributes(selectedAttributes);
            setDraftPriceRange(activePriceRange);
            setFiltersOpen(true);
          }}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" />
            <circle cx="9" cy="7" r="1.5" fill="currentColor" />
            <circle cx="15" cy="12" r="1.5" fill="currentColor" />
            <circle cx="11" cy="17" r="1.5" fill="currentColor" />
          </svg>
          <span>{activeFilterCount > 0 ? `Filters (${activeFilterCount})` : "Filters"}</span>
        </button>

        <label className={styles.search}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4 4" />
          </svg>
          <span className="sr-only">Search {collectionName.toLowerCase()}</span>
          <input
            value={search}
            onChange={(event) => {
              syncQueryInUrl(sort, event.target.value, selectedAttributes, priceRange);
            }}
            placeholder={searchPlaceholder}
          />
        </label>

        <div className={styles.sort}>
          <ThemedSelect
            id={`${collectionSlug}-sort`}
            ariaLabel={`Sort ${collectionName.toLowerCase()}`}
            options={curatedPath ? sortOptions.map((option) => option.value === "featured" ? { ...option, label: "Best Selling" } : option) : sortOptions}
            value={sort}
            onChange={(nextSort) => {
              syncQueryInUrl(nextSort, search, selectedAttributes, priceRange);
            }}
            variant="inline"
          />
        </div>
      </div>

      {(activeChips.length > 0 || filtered.length > 0) && (
        <div className={styles.filterStatusBar}>
          <span className={styles.resultCount} aria-live="polite">
            {filtered.length} {filtered.length === 1 ? emptyNoun.replace(/s$/, "") : emptyNoun}
          </span>
          {activeChips.length > 0 && (
            <div className={styles.filterActiveChips} aria-label="Active filters">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  className={styles.filterChip}
                  onClick={() => handleRemoveChip(chip)}
                  aria-label={`Remove ${chip.groupTitle}: ${chip.label}`}
                >
                  <span>{chip.groupTitle}: {chip.label}</span>
                  <span aria-hidden="true">×</span>
                </button>
              ))}
              <button type="button" className={styles.filterClearAll} onClick={handleClearAll}>
                Clear all
              </button>
            </div>
          )}
        </div>
      )}

      <CollectionFilterDrawer
        open={filtersOpen}
        collectionName={collectionName}
        activeCategoryLabel={category}
        resolvedFilterGroups={resolvedFilterGroups}
        scopedProducts={searchScopedProducts}
        isCurated={isCurated}
        selectedAttributes={draftAttributes}
        priceBounds={priceBounds}
        priceRange={draftPriceRange}
        matchingCount={draftMatchingCount}
        resultNoun={emptyNoun}
        onAttributeToggle={handleAttributeToggle}
        onPriceRangeChange={setDraftPriceRange}
        onClearGroup={handleClearDraftGroup}
        onReset={() => {
          setDraftAttributes({});
          setDraftPriceRange(priceBounds);
        }}
        onApply={() => {
          setFiltersOpen(false);
          syncQueryInUrl(sort, search, draftAttributes, draftPriceRange);
        }}
        onClose={() => setFiltersOpen(false)}
      />

      <section className={styles.productGrid} aria-label={collectionName}>
        {filtered.slice(0, 6).map((product, index) => renderCard(product, index))}
        {showFirstPoster && <CollectionGridPoster {...posters[0]} />}
        {filtered.slice(6, 10).map((product, index) => renderCard(product, index + 6))}
        {showSecondPoster && <CollectionGridPoster {...posters[1]} />}
        {filtered.slice(10).map((product, index) => renderCard(product, index + 10))}
        {!filtered.length && (
          <div className={styles.emptyWrap}>
            <p className={styles.empty}>
              No {emptyNoun} match those filters. Try adjusting or clearing your selections.
            </p>
            {(activeFilterCount > 0 || search.trim().length > 0) && (
              <button type="button" className={styles.emptyResetBtn} onClick={handleClearAll}>
                Clear all filters
              </button>
            )}
          </div>
        )}
      </section>

      <CollectionSeoContent seo={seo} />

      <PolicySummarySection />
    </main>
  );
}
