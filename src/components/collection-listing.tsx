"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type {
  CollectionPosterConfig,
  CollectionPriceFilter,
  CollectionProduct,
  CollectionSlug,
} from "@/lib/collection-catalogs";
import { resolveCategoryFromParam } from "@/lib/collection-catalogs";
import { subcategoryRouteOverrides } from "@/lib/subcategory-routes";
import { CollectionFilterDrawer } from "./collection-filter-drawer";
import { CollectionGridPoster, CollectionHeroPoster } from "./collection-hero-poster";
import { StorefrontProductCard } from "./storefront-product-card";
import { ThemedSelect, type SelectOption } from "./themed-select";
import styles from "./product-pages.module.css";

const sortOptions: SelectOption[] = [
  { value: "featured", label: "Sort by" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "name", label: "Name: A to Z" },
];

type AttributeGroup = { title: string; options: string[]; inputType?: "checkbox" | "radio" };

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
  priceFilters: CollectionPriceFilter[];
  attributeGroups?: AttributeGroup[];
  products: CollectionProduct[];
  searchPlaceholder: string;
  emptyNoun: string;
  posters: CollectionPosterConfig[];
  initialCategory?: string;
};

function matchesPriceFilter(price: number, selectedValue: string, filters: CollectionPriceFilter[]) {
  if (selectedValue === "all") return true;
  const active = filters.find((item) => item.value === selectedValue);
  if (!active) return true;
  if (active.min !== undefined && price < active.min) return false;
  if (active.max !== undefined && price > active.max) return false;
  return true;
}

export function CollectionListing({
  collectionSlug,
  collectionName,
  wishlistPrefix,
  hero,
  categories,
  priceFilters,
  attributeGroups,
  products,
  searchPlaceholder,
  emptyNoun,
  posters,
  initialCategory,
}: CollectionListingProps) {
  const [category, setCategory] = useState(() => resolveCategoryFromParam(categories, initialCategory));
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [priceFilter, setPriceFilter] = useState("all");
  const [draftCategory, setDraftCategory] = useState(category);
  const [draftPriceFilter, setDraftPriceFilter] = useState(priceFilter);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const result = products.filter((product) => {
      const matchesCat = category === "All" || product.category === category;
      const matchesSearch = !query || product.name.toLowerCase().includes(query) || product.category.toLowerCase().includes(query);
      const matchesPrice = matchesPriceFilter(product.price, priceFilter, priceFilters);
      return matchesCat && matchesSearch && matchesPrice;
    });
    if (sort === "price-low") result.sort((a, b) => a.price - b.price);
    if (sort === "price-high") result.sort((a, b) => b.price - a.price);
    if (sort === "name") result.sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [category, search, sort, priceFilter, priceFilters, products]);

  const showFirstPoster = Boolean(posters[0]) && category === "All" && !search.trim() && priceFilter === "all" && filtered.length >= 8;
  const showSecondPoster = Boolean(posters[1]) && category === "All" && !search.trim() && priceFilter === "all" && filtered.length >= 12;

  const renderCard = (product: CollectionProduct, index: number) => {
    const href = product.slug === "eternal-solis-ring" ? "/products/eternal-solis-ring" : `/products/eternal-solis-ring?item=${product.slug}`;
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
        subtitle={category === "All" ? hero.subtitle : `Discover the OHIRAA ${category.toLowerCase()} collection, selected for timeless elegance.`}
        meta={hero.meta}
        imageSrc={hero.imageSrc}
        imageAlt={hero.imageAlt}
      />

      <div className={styles.collectionSubHeader}>
        <div className={styles.collectionTitleRow}>
          <nav className={`${styles.breadcrumb} site-breadcrumb`} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>›</span>
            <Link href={`/${collectionSlug}`}>{collectionName}</Link>
            {category !== "All" && <><span>›</span><span aria-current="page">{category}</span></>}
          </nav>
        </div>
      </div>

      <nav className={styles.categoryPills} aria-label={`Filter ${collectionName.toLowerCase()} by category`}>
        {categories
          .filter((item) => category === "All" || item !== category)
          .map((item) => {
          const subcategorySlug = Object.entries(subcategoryRouteOverrides[collectionSlug] ?? {}).find(([, label]) => label === item)?.[0]
            ?? item.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
          return item === "All" ? (
            <Link key={item} className={category === item ? styles.activePill : ""} href={`/${collectionSlug}`}>{item}</Link>
          ) : (
            <Link key={item} className={category === item ? styles.activePill : ""} href={`/${collectionSlug}/${subcategorySlug}`}>{item}</Link>
          );
        })}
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
            setFiltersOpen(true);
          }}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" />
            <circle cx="9" cy="7" r="1.5" fill="currentColor" />
            <circle cx="15" cy="12" r="1.5" fill="currentColor" />
            <circle cx="11" cy="17" r="1.5" fill="currentColor" />
          </svg>
          <span>Filters</span>
        </button>

        <label className={styles.search}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4 4" />
          </svg>
          <span className="sr-only">Search {collectionName.toLowerCase()}</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={searchPlaceholder} />
        </label>

        <div className={styles.sort}>
          <ThemedSelect
            id={`${collectionSlug}-sort`}
            ariaLabel={`Sort ${collectionName.toLowerCase()}`}
            options={sortOptions}
            value={sort}
            onChange={setSort}
            variant="inline"
          />
        </div>
      </div>

      <CollectionFilterDrawer
        open={filtersOpen}
        collectionName={collectionName}
        categories={categories}
        priceFilters={priceFilters.map(({ label, value }) => ({ label, value }))}
        attributeGroups={attributeGroups}
        category={draftCategory}
        priceFilter={draftPriceFilter}
        onCategoryChange={setDraftCategory}
        onPriceChange={setDraftPriceFilter}
        onApply={() => {
          setCategory(draftCategory);
          setPriceFilter(draftPriceFilter);
          setFiltersOpen(false);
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
          <p className={styles.empty}>No {emptyNoun} match that search. Try a different name, category, or price range.</p>
        )}
      </section>
    </main>
  );
}
