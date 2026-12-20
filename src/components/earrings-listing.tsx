"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { formatUsd } from "@/lib/currency";
import { CollectionFilterDrawer } from "./collection-filter-drawer";
import { CollectionWishlistButton } from "./collection-wishlist-button";
import { CollectionGridPoster, CollectionHeroPoster } from "./collection-hero-poster";
import { ThemedSelect, type SelectOption } from "./themed-select";
import styles from "./product-pages.module.css";

const sortOptions: SelectOption[] = [
  { value: "featured", label: "Sort by" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "name", label: "Name: A to Z" },
];

const categories = ["All", "Stud Earrings", "Hoops & Huggies Earrings", "Drop & Dangle Earrings", "Cocktail & Statement Earrings"];
const priceFilters = [
  { label: "All Prices", value: "all" },
  { label: "Under $350", value: "under-350" },
  { label: "$350 – $410", value: "350-410" },
  { label: "Above $410", value: "above-410" },
];

export const earringCatalog = [
  { name: "Diamond Floral Stud Earrings", price: 300, category: "Stud Earrings", image: "megamenu/earrings-stud.jpg", studio: true },
  { name: "Gold Huggie Hoop Earrings", price: 350, category: "Hoops & Huggies Earrings", image: "megamenu/earrings-hoops.jpg", studio: true },
  { name: "Teardrop Drop Earrings", price: 390, category: "Drop & Dangle Earrings", image: "megamenu/earrings-drop.jpg", studio: true },
  { name: "Knot Statement Earrings", price: 430, category: "Cocktail & Statement Earrings", image: "megamenu/earrings-cocktail.jpg", studio: true },
  { name: "Pearl Halo Stud Earrings", price: 330, category: "Stud Earrings", image: "products/image04-gold-earring.png", studio: false },
  { name: "Bow Drop Earrings", price: 370, category: "Drop & Dangle Earrings", image: "lookbook/bloom/image-5.png", studio: false },
  { name: "Diamond Huggie Earrings", price: 350, category: "Hoops & Huggies Earrings", image: "lookbook/bloom/image-8.png", studio: false },
  { name: "Twisted Sculptural Gold Hoops", price: 380, category: "Hoops & Huggies Earrings", image: "categories/Sculptural Gold Twisted Hoops.png", studio: false },
  { name: "Bloom Floral Diamond Studs", price: 410, category: "Stud Earrings", image: "lookbook/bloom/image-13.png", studio: false },
  { name: "Marquise Cascade Drop Earrings", price: 500, category: "Drop & Dangle Earrings", image: "lookbook/bloom/image-2.png", studio: false },
  { name: "Pear Halo Drop Earrings", price: 460, category: "Drop & Dangle Earrings", image: "lookbook/bloom/image-11.png", studio: false },
  { name: "Sculpted Gold Oval Hoops", price: 360, category: "Hoops & Huggies Earrings", image: "categories/earrings-poster.png", studio: false },
];

export function EarringsListing() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [priceFilter, setPriceFilter] = useState("all");
  const [draftCategory, setDraftCategory] = useState(category);
  const [draftPriceFilter, setDraftPriceFilter] = useState(priceFilter);

  const filtered = useMemo(() => {
    const result = earringCatalog.filter((product) => {
      const matchesCat = category === "All" || product.category === category;
      const matchesSearch = product.name.toLowerCase().includes(search.trim().toLowerCase());
      const matchesPrice =
        priceFilter === "all" ||
        (priceFilter === "under-350" && product.price < 350) ||
        (priceFilter === "350-410" && product.price >= 350 && product.price <= 410) ||
        (priceFilter === "above-410" && product.price > 410);
      return matchesCat && matchesSearch && matchesPrice;
    });
    if (sort === "price-low") result.sort((a, b) => a.price - b.price);
    if (sort === "price-high") result.sort((a, b) => b.price - a.price);
    if (sort === "name") result.sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [category, search, sort, priceFilter]);

  return (
    <main className={`${styles.page} ${styles.collectionPage}`}>
      <CollectionHeroPoster
        eyebrow="OHIRAA · FINE EARRINGS"
        title="Radiance in Every Silhouette"
        subtitle="Sculptural 18K gold hoops, luminous diamond studs, and delicate drops designed for effortless poise."
        meta="18K Gold · Hand-Set Brilliance"
        imageSrc="/assets/collections/earrings-hero-poster.jpg"
        imageAlt="18K yellow gold huggie hoops and diamond stud earrings resting on deep burgundy velvet"
      />

      <div className={styles.collectionSubHeader}>
        <div className={styles.collectionTitleRow}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>›</span>
            <span>Earrings</span>
          </nav>
        </div>
      </div>

      <nav className={styles.categoryPills} aria-label="Filter earrings by category">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            className={category === item ? styles.activePill : ""}
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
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
          <span className="sr-only">Search earrings</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search earrings..." />
        </label>

        <div className={styles.sort}>
          <ThemedSelect
            id="earrings-sort"
            ariaLabel="Sort earrings"
            options={sortOptions}
            value={sort}
            onChange={setSort}
            variant="inline"
          />
        </div>
      </div>

      <CollectionFilterDrawer
        open={filtersOpen}
        collectionName="Earrings"
        categories={categories}
        priceFilters={priceFilters}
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

      <section className={styles.productGrid} aria-label="Earrings">
        {(() => {
          const showPosters = category === "All" && !search.trim() && priceFilter === "all" && filtered.length >= 12;
          const renderCard = (product: (typeof filtered)[number], index: number) => {
            const href = "/products/eternal-solis-ring";
            const image = `/assets/${product.image}`;
            const productIndex = earringCatalog.indexOf(product);
            return <article className={`${styles.productCard} ${styles.collectionCardShell}`} key={product.name}>
              <Link className={styles.collectionCardLink} href={href}>
                <div className={styles.productImage}>
                  <Image
                    src={image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 650px) 47vw, (max-width: 1000px) 31vw, 23vw"
                    priority={index < 4}
                    className={product.studio ? styles.studioImage : undefined}
                  />
                </div>
                <span className={styles.productName}>{product.name}</span>
                <span className={styles.productPrice}>{formatUsd(product.price)}</span>
              </Link>
              <CollectionWishlistButton item={{ id: `earring:${productIndex}:${product.name}`, name: product.name, price: product.price, image, href }} />
            </article>;
          };

          return (
            <>
              {filtered.slice(0, 4).map((product, index) => renderCard(product, index))}
              {filtered.slice(4, 6).map((product, index) => renderCard(product, index + 4))}
              {showPosters && (
                <CollectionGridPoster
                  href="/lookbook"
                  imageSrc="/assets/lookbook/collection/image-2.png"
                  imageAlt="Deia Collection fine earrings editorial"
                  title="Deia Collection"
                  subtitle="Sculptural drop silhouettes in warm 18K gold."
                  ctaLabel="Explore Collection"
                />
              )}
              {filtered.slice(6, 10).map((product, index) => renderCard(product, index + 6))}
              {showPosters && (
                <CollectionGridPoster
                  href="/lookbook/bloom"
                  imageSrc="/assets/lookbook/collection/image-3.png"
                  imageAlt="Bloom Edit fine jewellery editorial"
                  title="Light, Sculpted"
                  subtitle="Everyday diamond radiance crafted to linger."
                  ctaLabel="Explore Signature"
                />
              )}
              {filtered.slice(10).map((product, index) => renderCard(product, index + 10))}
            </>
          );
        })()}
        {!filtered.length && (
          <p className={styles.empty}>No earrings match that search. Try a different name, category, or price range.</p>
        )}
      </section>
    </main>
  );
}
