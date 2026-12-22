"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  braceletCatalog,
  earringCatalog,
  forHimCatalog,
  necklaceCatalog,
  ringCatalog,
  type CollectionSlug,
} from "@/lib/collection-catalogs";
import { readWishlist, saveWishlist, type SavedItem } from "@/components/saved-items-page";
import { formatUsd } from "@/lib/currency";
import styles from "@/components/commerce-pages.module.css";

type Product = SavedItem & { category: string; type: CollectionSlug };

const catalog: Product[] = [
  ...ringCatalog.map((item) => ({
    id: `ring:${item.slug}`,
    name: item.name,
    price: item.price,
    image: `/assets/${item.image}`,
    href: item.slug === "eternal-solis-ring" ? "/products/eternal-solis-ring" : `/products/eternal-solis-ring?item=${item.slug}`,
    category: item.category,
    type: "rings" as const,
  })),
  ...necklaceCatalog.map((item) => ({
    id: `necklace:${item.slug}`,
    name: item.name,
    price: item.price,
    image: `/assets/${item.image}`,
    href: `/products/eternal-solis-ring?item=${item.slug}`,
    category: item.category,
    type: "necklaces" as const,
  })),
  ...braceletCatalog.map((item) => ({
    id: `bracelet:${item.slug}`,
    name: item.name,
    price: item.price,
    image: `/assets/${item.image}`,
    href: `/products/eternal-solis-ring?item=${item.slug}`,
    category: item.category,
    type: "bracelets" as const,
  })),
  ...earringCatalog.map((item) => ({
    id: `earring:${item.slug}`,
    name: item.name,
    price: item.price,
    image: `/assets/${item.image}`,
    href: `/products/eternal-solis-ring?item=${item.slug}`,
    category: item.category,
    type: "earrings" as const,
  })),
  ...forHimCatalog.map((item) => ({
    id: `for-him:${item.slug}`,
    name: item.name,
    price: item.price,
    image: `/assets/${item.image}`,
    href: `/products/eternal-solis-ring?item=${item.slug}`,
    category: item.category,
    type: "for-him" as const,
  })),
];

export function SearchPageView({ initialQuery = "" }: { initialQuery?: string }) {
 const [query, setQuery] = useState(initialQuery);
 const [saved, setSaved] = useState<string[]>([]);
 useEffect(() => { const sync = () => setSaved(readWishlist().map((item) => item.id)); sync(); window.addEventListener("storage", sync); window.addEventListener("ohiraa-wishlist-change", sync); return () => { window.removeEventListener("storage", sync); window.removeEventListener("ohiraa-wishlist-change", sync); }; }, []);
 const results = useMemo(() => { const q = query.trim().toLowerCase(); return catalog.filter((p) => !q || `${p.name} ${p.category} ${p.type.replaceAll("-", " ")}`.toLowerCase().includes(q)); }, [query]);
 function toggle(product: Product) { const current = readWishlist(); const exists = current.some((item) => item.id === product.id); const next = exists ? current.filter((item) => item.id !== product.id) : [...current, { id: product.id, name: product.name, price: product.price, image: product.image, href: product.href }]; saveWishlist(next); setSaved(next.map((item) => item.id)); }
 return <main className={styles.page}><div className={styles.wrap}><nav className={`${styles.crumb} site-breadcrumb`} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">›</span><span>Search</span></nav><header className={styles.intro}><p className={styles.eyebrow}>A THOUGHTFUL SEARCH</p><h1 className={styles.title}>Find your piece</h1><p className={styles.description}>Search across OHIRAA rings, necklaces, bracelets, earrings, and men&apos;s fine jewellery.</p><form className={styles.searchForm} action="/search" role="search"><label className="sr-only" htmlFor="catalog-search">Search jewellery</label><input id="catalog-search" type="search" name="q" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try “diamond”, “tennis”, “pearl” or “watch”…" /><button type="submit">Search　→</button></form></header><div className={styles.resultsHead}><span>{results.length} {results.length === 1 ? "piece" : "pieces"}{query.trim() ? ` for “${query.trim()}”` : " to discover"}</span><span>All collections</span></div>{results.length ? <section className={styles.resultsGrid} aria-label="Search results">{results.map((product) => { const isSaved = saved.includes(product.id); return <article className={styles.resultCard} key={product.id}><Link className={styles.resultPhoto} href={product.href}><Image src={product.image} alt={product.name} fill sizes="(max-width: 640px) 46vw, 24vw" /></Link><div className={styles.resultInfo}><p>{product.category}</p><h2>{product.name}</h2><p>{formatUsd(product.price)}</p><div className={styles.resultActions}><Link href={product.href}>View piece</Link><button type="button" aria-pressed={isSaved} onClick={() => toggle(product)}>{isSaved ? "Saved ♥" : "Save ♡"}</button></div></div></article>; })}</section> : <section className={styles.empty}><h2>No pieces found</h2><p className={styles.description}>Try a broader search such as “ring”, “necklace”, “bracelet” or “diamond”.</p></section>}</div></main>;
}
