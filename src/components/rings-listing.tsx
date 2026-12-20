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

const categories = ["All", "Solitaire Rings", "Eternity Bands", "Fashion Rings", "Toi Et Moi Rings", "Cocktail Rings"];
const priceFilters = [
  { label: "All Prices", value: "all" },
  { label: "Under $540", value: "under-540" },
  { label: "$540 – $810", value: "540-810" },
  { label: "Above $810", value: "above-810" },
];

const ringAttributeGroups = [
  { title: "Sub Category", options: ["Cocktail & Statement Rings", "Daily Wear Rings", "Engagement Rings", "Eternity Band Rings", "Solitaire Rings", "Stackable Rings", "Toi et Moi Rings"] },
  { title: "Occasion", options: ["bridal", "daily-wear", "evening", "festive", "gift", "office"] },
  { title: "Audience", options: ["women"] },
  { title: "Metal", options: ["14kt", "18kt", "925-silver", "9kt", "gold", "silver"] },
  { title: "Stone", options: ["baguette", "cushion", "emerald-cut", "heart", "lab-grown-diamond", "lab-grown-gemstone", "marquise", "oval", "pear", "princess", "round"] },
  { title: "Style", options: ["classic", "cluster", "eternity", "halo", "minimal", "modern", "solitaire", "statement", "toi-et-moi"] },
  { title: "Metal Type", options: ["Gold", "Silver"] },
  { title: "Metal Color", options: ["Rose", "White", "Yellow"] },
  { title: "Metal Purity", options: ["14KT", "18KT", "925 SILVER", "9KT"] },
  { title: "Gemstone Type", options: ["Diamond", "Gemstone"] },
  { title: "Gemstone Color", options: ["Amethyst (Purple)", "Aquamarine (Aqua Blue)", "Citrine (Yellow)", "Diamond (Blue)", "Diamond (Green)", "Diamond (Pink)", "Diamond (White)", "Diamond (Yellow)", "Emerald (Green)", "Onyx (Black)", "Peridot (Parrot Green)", "Ruby (Red)", "Sapphire (Blue)", "Sapphire (Pink)"] },
  { title: "Gemstone Quality", options: ["Laboratory Grown"] },
  { title: "Diamond Quality", options: ["VVS-VS/D-E-F"] },
  { title: "Stone Shape", options: ["Asscher", "Baguette", "Calf", "Emerald", "Heart", "Hexagon", "Kite", "Long Cushion", "Long Radiant", "Marquise", "Octagon", "Oval", "Pear", "Princess", "Round", "Shield", "Square Cushion", "Square Emerald", "Square Radiant", "Star", "Trillion"] },
];

export const ringCatalog = [
  { slug: "eternal-solis-ring", name: "Eternal Solis Ring", price: 490, category: "Solitaire Rings", image: "megamenu/rings-solitaire.jpg", studio: true },
  { slug: "celeste-diamond-eternity-band", name: "Celeste Diamond Eternity Band", price: 670, category: "Eternity Bands", image: "megamenu/rings-eternity.jpg", studio: true },
  { slug: "emerald-ribbed-statement-ring", name: "Emerald Ribbed Statement Ring", price: 850, category: "Fashion Rings", image: "megamenu/rings-fashion.jpg", studio: true },
  { slug: "toi-et-moi-duo-ring", name: "Toi Et Moi Duo Ring", price: 750, category: "Toi Et Moi Rings", image: "megamenu/rings-toi-et-moi.jpg", studio: true },
  { slug: "sapphire-deco-cocktail-ring", name: "Sapphire Deco Cocktail Ring", price: 910, category: "Cocktail Rings", image: "megamenu/rings-cocktail.jpg", studio: true },
  { slug: "aurelia-signet-gold-ring", name: "Aurelia Signet Gold Ring", price: 520, category: "Fashion Rings", image: "megamenu/him-rings.jpg", studio: true },
  { slug: "lumina-pave-promise-ring", name: "Lumina Pavé Promise Ring", price: 580, category: "Eternity Bands", image: "categories/rings-poster.png", studio: false },
  { slug: "solis-pave-stacking-band", name: "Solis Pavé Stacking Band", price: 560, category: "Eternity Bands", image: "categories/Elegant Gold Wedding Ring Pair.png", studio: false },
  { slug: "marquise-petal-diamond-ring", name: "Marquise Petal Diamond Ring", price: 710, category: "Solitaire Rings", image: "lookbook/bloom/image-4.png", studio: false },
  { slug: "bloom-cluster-diamond-ring", name: "Bloom Cluster Diamond Ring", price: 800, category: "Cocktail Rings", image: "lookbook/bloom/image-14.png", studio: false },
  { slug: "petal-crown-cocktail-ring", name: "Petal Crown Cocktail Ring", price: 770, category: "Cocktail Rings", image: "lookbook/bloom/image-12.png", studio: false },
  { slug: "celeste-marquise-trio-ring", name: "Celeste Marquise Trio Ring", price: 640, category: "Toi Et Moi Rings", image: "lookbook/bloom/image-9.png", studio: false },
];

function resolveInitialCategory(param?: string) {
  if (!param) return "All";
  const match = categories.find((item) => item.toLowerCase().replaceAll(" ", "-") === param.toLowerCase());
  return match ?? "All";
}

export function RingsListing({ initialCategory }: { initialCategory?: string }) {
  const [category, setCategory] = useState(() => resolveInitialCategory(initialCategory));
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [priceFilter, setPriceFilter] = useState("all");
  const [draftCategory, setDraftCategory] = useState(category);
  const [draftPriceFilter, setDraftPriceFilter] = useState(priceFilter);

  const filtered = useMemo(() => {
    const result = ringCatalog.filter((product) => {
      const matchesCat = category === "All" || product.category === category;
      const matchesSearch = product.name.toLowerCase().includes(search.trim().toLowerCase());
      const matchesPrice =
        priceFilter === "all" ||
        (priceFilter === "under-540" && product.price < 540) ||
        (priceFilter === "540-810" && product.price >= 540 && product.price <= 810) ||
        (priceFilter === "above-810" && product.price > 810);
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
        eyebrow="OHIRAA · FINE RINGS"
        title="Crafted to Mark Forever"
        subtitle="18K gold solitaires, eternity bands, and sculptural statement rings adorned with conflict-free diamonds."
        meta="18K Gold · Conflict-Free Diamonds"
        imageSrc="/assets/collections/rings-hero-poster.jpg"
        imageAlt="18K yellow gold solitaire, eternity, and emerald-cut diamond rings arranged on deep burgundy velvet"
      />

      <div className={styles.collectionSubHeader}>
        <div className={styles.collectionTitleRow}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>›</span>
            <span>Rings</span>
          </nav>
        </div>
      </div>

      <nav className={styles.categoryPills} aria-label="Filter rings by category">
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
          <span className="sr-only">Search rings</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search rings..." />
        </label>

        <div className={styles.sort}>
          <ThemedSelect
            id="rings-sort"
            ariaLabel="Sort rings"
            options={sortOptions}
            value={sort}
            onChange={setSort}
            variant="inline"
          />
        </div>
      </div>

      <CollectionFilterDrawer
        open={filtersOpen}
        collectionName="Rings"
        categories={categories}
        priceFilters={priceFilters}
        attributeGroups={ringAttributeGroups}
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

      <section className={styles.productGrid} aria-label="Rings">
        {(() => {
          const showPosters = category === "All" && !search.trim() && priceFilter === "all" && filtered.length >= 12;
          const renderCard = (product: (typeof filtered)[number], index: number) => {
            const href = product.slug === "eternal-solis-ring" ? "/products/eternal-solis-ring" : `/products/eternal-solis-ring?item=${product.slug}`;
            const image = `/assets/${product.image}`;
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
              <CollectionWishlistButton item={{ id: `ring:${product.slug}`, name: product.name, price: product.price, image, href }} />
            </article>;
          };

          return (
            <>
              {filtered.slice(0, 4).map((product, index) => renderCard(product, index))}
              {filtered.slice(4, 6).map((product, index) => renderCard(product, index + 4))}
              {showPosters && (
                <CollectionGridPoster
                  href="/lookbook"
                  imageSrc="/assets/lookbook/collection/image-1.png"
                  imageAlt="Deia Collection fine rings editorial"
                  title="Deia Collection"
                  subtitle="Classic carvings to embody timeless elegance."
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
                  subtitle="Where precision meets everyday diamond radiance."
                  ctaLabel="Explore Signature"
                />
              )}
              {filtered.slice(10).map((product, index) => renderCard(product, index + 10))}
            </>
          );
        })()}
        {!filtered.length && (
          <p className={styles.empty}>No rings match that search. Try a different name, category, or price range.</p>
        )}
      </section>
    </main>
  );
}
