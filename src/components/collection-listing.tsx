"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import type {
  CollectionAttributeGroup,
  CollectionPosterConfig,
  CollectionPriceFilter,
  CollectionProduct,
  CollectionSlug,
} from "@/lib/collection-catalogs";
import { resolveCategoryFromParam, sharedCollectionAttributeGroups, slugifyCategory } from "@/lib/collection-catalogs";
import {
  countActiveFilterSelections,
  isCoreFilterCategory,
  parseFilterSearchParams,
  productMatchesAllFilters,
  resolveFiltersForRoute,
} from "@/lib/filter-config";
import {
  getCategoryHref,
  getCategoryOrSubcategoryHref,
  getProductHref,
  getSubcategoryLabel,
  resolveSubcategorySlug,
} from "@/lib/subcategory-routes";
import { CollectionFilterDrawer } from "./collection-filter-drawer";
import { CollectionGridPoster, CollectionHeroPoster } from "./collection-hero-poster";
import { StorefrontProductCard } from "./storefront-product-card";
import { ThemedSelect, type SelectOption } from "./themed-select";
import styles from "./product-pages.module.css";

const PAGE_SIZE = 12;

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
  priceFilters?: CollectionPriceFilter[];
  attributeGroups?: CollectionAttributeGroup[];
  products: CollectionProduct[];
  searchPlaceholder: string;
  emptyNoun: string;
  posters: CollectionPosterConfig[];
  initialCategory?: string;
  curatedPath?: string;
};

function matchesPriceFilter(price: number, selectedValue: string, filters: CollectionPriceFilter[]) {
  if (selectedValue === "all") return true;
  const active = filters.find((item) => item.value === selectedValue);
  if (!active) return true;
  if (active.min !== undefined && price < active.min) return false;
  if (active.max !== undefined && price > active.max) return false;
  return true;
}

function productMatchesCategory(product: CollectionProduct, collectionSlug: CollectionSlug, targetCategory: string, curatedPath?: string) {
  if (targetCategory === "All") return true;
  if (curatedPath) return (product.primaryCategory ?? product.collectionSlug) === slugifyCategory(targetCategory);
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
  priceFilters = [],
  attributeGroups = sharedCollectionAttributeGroups,
  products,
  searchPlaceholder,
  emptyNoun,
  posters,
  initialCategory,
  curatedPath,
}: CollectionListingProps) {
  const router = useRouter();
  const useDynamicFilters = isCoreFilterCategory(collectionSlug);

  const category = useMemo(
    () => resolveCategoryFromParam(categories, initialCategory),
    [categories, initialCategory],
  );
  const activeSubcategorySlug = useMemo(
    () => (curatedPath || category === "All" ? undefined : resolveSubcategorySlug(collectionSlug, category)),
    [curatedPath, collectionSlug, category],
  );

  // Dynamically resolve inherited parent + subcategory-specific filters for active route
  const resolvedFilterGroups = useMemo(
    () => (useDynamicFilters ? resolveFiltersForRoute(collectionSlug, activeSubcategorySlug) : []),
    [useDynamicFilters, collectionSlug, activeSubcategorySlug],
  );

  const locationSearch = useSyncExternalStore(
    subscribeToLocationSearch,
    getLocationSearchSnapshot,
    getServerLocationSearchSnapshot,
  );

  const { search, sort, priceFilter, page, selectedAttributes } = useMemo(() => {
    const params = new URLSearchParams(locationSearch);
    const urlSort = normalizeSortValue(params.get("sort"));
    const urlQuery = params.get("q") ?? "";
    const parsedPage = Number.parseInt(params.get("page") ?? "1", 10);
    const validPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

    if (useDynamicFilters) {
      const parsedDynamic = parseFilterSearchParams(locationSearch, resolvedFilterGroups);
      return {
        search: urlQuery,
        sort: urlSort,
        priceFilter: "all",
        page: validPage,
        selectedAttributes: parsedDynamic,
      };
    }

    const urlPrice = params.get("price");
    const validPrice = urlPrice && priceFilters.some((item) => item.value === urlPrice) ? urlPrice : "all";
    const parsedLegacy: Record<string, string[]> = {};
    for (const group of attributeGroups) {
      const raw = params.get(group.key);
      if (!raw) continue;
      const values = raw
        .split(",")
        .map((v) => v.trim())
        .filter((v) => group.options.includes(v));
      if (values.length > 0) parsedLegacy[group.key] = values;
    }
    return { search: urlQuery, sort: urlSort, priceFilter: validPrice, page: validPage, selectedAttributes: parsedLegacy };
  }, [locationSearch, useDynamicFilters, resolvedFilterGroups, priceFilters, attributeGroups]);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draftCategory, setDraftCategory] = useState(category);
  const [draftPriceFilter, setDraftPriceFilter] = useState(priceFilter);
  const [draftAttributes, setDraftAttributes] = useState<Record<string, string[]>>(selectedAttributes);

  // Dynamically resolve groups inside the drawer when user switches Draft Category
  const draftSubcategorySlug = useMemo(
    () => (curatedPath || draftCategory === "All" ? undefined : resolveSubcategorySlug(collectionSlug, draftCategory)),
    [curatedPath, collectionSlug, draftCategory],
  );
  const draftResolvedGroups = useMemo(
    () => (useDynamicFilters ? resolveFiltersForRoute(collectionSlug, draftSubcategorySlug) : []),
    [useDynamicFilters, collectionSlug, draftSubcategorySlug],
  );

  const buildFilterQuery = useCallback(
    (
      nextSort: string,
      nextPrice: string,
      nextSearch: string,
      nextAttributes: Record<string, string[]>,
      nextPage: number,
      targetGroups: { key: string; options: { value: string }[] }[],
    ) => {
      const params = new URLSearchParams();

      const sortParam = toUrlSortValue(nextSort);
      if (sortParam) params.set("sort", sortParam);

      if (!useDynamicFilters && nextPrice && nextPrice !== "all") {
        params.set("price", nextPrice);
      }

      if (nextSearch.trim().length > 0) params.set("q", nextSearch);

      for (const group of targetGroups) {
        const valid = new Set(group.options.map((o) => o.value));
        const vals = (nextAttributes[group.key] ?? []).filter((v) => valid.has(v));
        if (vals.length > 0) params.set(group.key, vals.join(","));
      }

      if (nextPage > 1) params.set("page", String(nextPage));

      const qs = params.toString();
      return qs ? `?${qs}` : "";
    },
    [useDynamicFilters],
  );

  const activeGroupTargets = useMemo(
    () =>
      useDynamicFilters
        ? resolvedFilterGroups.map((g) => ({ key: g.key, options: g.options }))
        : attributeGroups.map((g) => ({ key: g.key, options: g.options.map((v) => ({ value: v })) })),
    [useDynamicFilters, resolvedFilterGroups, attributeGroups],
  );

  const syncQueryInUrl = useCallback(
    (
      nextSort: string,
      nextPrice: string,
      nextSearch: string,
      nextAttributes: Record<string, string[]>,
      nextPage = 1,
    ) => {
      const qs = buildFilterQuery(nextSort, nextPrice, nextSearch, nextAttributes, nextPage, activeGroupTargets);
      const nextUrl = `${window.location.pathname}${qs}`;
      window.history.replaceState(null, "", nextUrl);
      window.dispatchEvent(new Event(URL_QUERY_CHANGE_EVENT));
    },
    [buildFilterQuery, activeGroupTargets],
  );

  const handleAttributeToggle = useCallback(
    (groupKey: string, value: string, inputType: "checkbox" | "radio") => {
      setDraftAttributes((current) => {
        const existing = current[groupKey] ?? [];
        if (inputType === "radio") {
          return { ...current, [groupKey]: [value] };
        }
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
    },
    [],
  );

  const handleClearDraftGroup = useCallback((groupKey: string) => {
    setDraftAttributes((current) => {
      const copy = { ...current };
      delete copy[groupKey];
      return copy;
    });
  }, []);

  const handleDraftCategoryChange = useCallback(
    (nextCat: string) => {
      setDraftCategory(nextCat);
      if (useDynamicFilters) {
        // Drop incompatible filter selections when changing draft subcategory
        const nextSub = nextCat === "All" ? undefined : resolveSubcategorySlug(collectionSlug, nextCat);
        const nextGroups = resolveFiltersForRoute(collectionSlug, nextSub);
        setDraftAttributes((current) => {
          const sanitized: Record<string, string[]> = {};
          for (const g of nextGroups) {
            const vals = current[g.key];
            if (!vals || vals.length === 0) continue;
            const validSet = new Set(g.options.map((o) => o.value));
            const kept = vals.filter((v) => validSet.has(v));
            if (kept.length > 0) sanitized[g.key] = kept;
          }
          return sanitized;
        });
      }
    },
    [useDynamicFilters, collectionSlug],
  );

  // Scoped products for live counts inside the drawer
  const draftScopedProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCat = productMatchesCategory(product, collectionSlug, draftCategory, curatedPath);
      const matchesSearch = !query || product.name.toLowerCase().includes(query) || product.category.toLowerCase().includes(query);
      return matchesCat && matchesSearch;
    });
  }, [products, collectionSlug, curatedPath, draftCategory, search]);

  const draftMatchingCount = useMemo(() => {
    if (!useDynamicFilters) return undefined;
    return draftScopedProducts.filter((product) =>
      productMatchesAllFilters(product, draftResolvedGroups, draftAttributes),
    ).length;
  }, [useDynamicFilters, draftScopedProducts, draftResolvedGroups, draftAttributes]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const result = products.filter((product) => {
      const matchesCat = productMatchesCategory(product, collectionSlug, category, curatedPath);
      const matchesSearch = !query || product.name.toLowerCase().includes(query) || product.category.toLowerCase().includes(query);

      if (useDynamicFilters) {
        return matchesCat && matchesSearch && productMatchesAllFilters(product, resolvedFilterGroups, selectedAttributes);
      }

      const matchesPrice = matchesPriceFilter(product.price, priceFilter, priceFilters);
      const matchesAttributes = attributeGroups.every((group) => {
        const selectedValues = selectedAttributes[group.key];
        if (!selectedValues || selectedValues.length === 0) return true;
        const productValues = product.attributes?.[group.key] ?? [];
        if (productValues.length === 0) return false;
        return selectedValues.some((val) =>
          productValues.some((pv) => pv.toLowerCase() === val.toLowerCase()),
        );
      });
      return matchesCat && matchesSearch && matchesPrice && matchesAttributes;
    });
    if (sort === "price-low") result.sort((a, b) => a.price - b.price);
    if (sort === "price-high") result.sort((a, b) => b.price - a.price);
    if (sort === "name") result.sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [
    collectionSlug,
    curatedPath,
    category,
    search,
    sort,
    useDynamicFilters,
    resolvedFilterGroups,
    priceFilter,
    priceFilters,
    products,
    attributeGroups,
    selectedAttributes,
  ]);

  const activeFilterCount =
    countActiveFilterSelections(selectedAttributes) + (!useDynamicFilters && priceFilter !== "all" ? 1 : 0);

  const activeChips = useMemo(() => {
    const chips: { key: string; groupKey: string; groupTitle: string; value: string; label: string; isLegacyPrice?: boolean }[] = [];
    if (useDynamicFilters) {
      for (const group of resolvedFilterGroups) {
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
    } else {
      if (priceFilter !== "all") {
        const match = priceFilters.find((p) => p.value === priceFilter);
        if (match) {
          chips.push({
            key: `price:${match.value}`,
            groupKey: "price",
            groupTitle: "Price",
            value: match.value,
            label: match.label,
            isLegacyPrice: true,
          });
        }
      }
      for (const group of attributeGroups) {
        const selected = selectedAttributes[group.key] ?? [];
        for (const val of selected) {
          chips.push({
            key: `${group.key}:${val}`,
            groupKey: group.key,
            groupTitle: group.title,
            value: val,
            label: val,
          });
        }
      }
    }
    return chips;
  }, [useDynamicFilters, resolvedFilterGroups, selectedAttributes, priceFilter, priceFilters, attributeGroups]);

  const handleRemoveChip = useCallback(
    (chip: (typeof activeChips)[number]) => {
      if (chip.isLegacyPrice) {
        syncQueryInUrl(sort, "all", search, selectedAttributes, 1);
        return;
      }
      const existing = selectedAttributes[chip.groupKey] ?? [];
      const nextValues = existing.filter((v) => v !== chip.value);
      const nextAttributes = { ...selectedAttributes };
      if (nextValues.length > 0) nextAttributes[chip.groupKey] = nextValues;
      else delete nextAttributes[chip.groupKey];
      syncQueryInUrl(sort, priceFilter, search, nextAttributes, 1);
    },
    [selectedAttributes, sort, priceFilter, search, syncQueryInUrl],
  );

  const handleClearAll = useCallback(() => {
    syncQueryInUrl(sort, "all", "", {}, 1);
  }, [sort, syncQueryInUrl]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedProducts = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const showFirstPoster =
    Boolean(posters[0]) &&
    category === "All" &&
    !search.trim() &&
    activeFilterCount === 0 &&
    currentPage === 1 &&
    paginatedProducts.length >= 8;
  const showSecondPoster =
    Boolean(posters[1]) &&
    category === "All" &&
    !search.trim() &&
    activeFilterCount === 0 &&
    currentPage === 1 &&
    paginatedProducts.length >= 12;

  const renderCard = (product: CollectionProduct, index: number) => {
    const href = getProductHref(product.slug);
    const image = `/assets/${product.image}`;
    return (
      <StorefrontProductCard
        key={product.slug}
        product={{ id: product.slug, name: product.name, price: product.price, image, href, studio: product.studio }}
        wishlistPrefix={wishlistPrefix}
        priority={index < 4}
      />
    );
  };

  return (
    <main className={`${styles.page} ${styles.collectionPage}`}>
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
      </div>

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
            setDraftCategory(category);
            setDraftPriceFilter(priceFilter);
            setDraftAttributes(selectedAttributes);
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
              syncQueryInUrl(sort, priceFilter, event.target.value, selectedAttributes, 1);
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
              syncQueryInUrl(nextSort, priceFilter, search, selectedAttributes, 1);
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
        categories={categories}
        priceFilters={useDynamicFilters ? [] : priceFilters.map(({ label, value }) => ({ label, value }))}
        attributeGroups={useDynamicFilters ? [] : attributeGroups}
        resolvedFilterGroups={useDynamicFilters ? draftResolvedGroups : undefined}
        scopedProducts={useDynamicFilters ? draftScopedProducts : undefined}
        category={draftCategory}
        priceFilter={draftPriceFilter}
        selectedAttributes={draftAttributes}
        matchingCount={draftMatchingCount}
        resultNoun={emptyNoun}
        onCategoryChange={handleDraftCategoryChange}
        onPriceChange={setDraftPriceFilter}
        onAttributeToggle={handleAttributeToggle}
        onClearGroup={handleClearDraftGroup}
        onReset={() => {
          setDraftCategory(category !== "All" ? category : "All");
          setDraftPriceFilter("all");
          setDraftAttributes({});
        }}
        onApply={() => {
          setFiltersOpen(false);
          const targetGroups = useDynamicFilters
            ? draftResolvedGroups.map((g) => ({ key: g.key, options: g.options }))
            : attributeGroups.map((g) => ({ key: g.key, options: g.options.map((v) => ({ value: v })) }));
          const nextQuery = buildFilterQuery(sort, draftPriceFilter, search, draftAttributes, 1, targetGroups);
          if (draftCategory !== category) {
            const targetPath = curatedPath
              ? (draftCategory === "All" ? curatedPath : `${curatedPath}/${slugifyCategory(draftCategory)}`)
              : getCategoryOrSubcategoryHref(collectionSlug, draftCategory);
            router.push(`${targetPath}${nextQuery}`);
          } else {
            window.history.replaceState(null, "", `${window.location.pathname}${nextQuery}`);
            window.dispatchEvent(new Event(URL_QUERY_CHANGE_EVENT));
          }
        }}
        onClose={() => setFiltersOpen(false)}
      />

      <section className={styles.productGrid} aria-label={collectionName}>
        {paginatedProducts.slice(0, 6).map((product, index) => renderCard(product, index))}
        {showFirstPoster && <CollectionGridPoster {...posters[0]} />}
        {paginatedProducts.slice(6, 10).map((product, index) => renderCard(product, index + 6))}
        {showSecondPoster && <CollectionGridPoster {...posters[1]} />}
        {paginatedProducts.slice(10).map((product, index) => renderCard(product, index + 10))}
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

      {totalPages > 1 && (
        <nav className={styles.pagination} aria-label="Collection pagination">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => syncQueryInUrl(sort, priceFilter, search, selectedAttributes, currentPage - 1)}
          >
            Previous
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => syncQueryInUrl(sort, priceFilter, search, selectedAttributes, currentPage + 1)}
          >
            Next
          </button>
        </nav>
      )}
    </main>
  );
}
