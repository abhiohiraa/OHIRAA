"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { earringCatalog } from "@/components/earrings-listing";
import { ringCatalog } from "@/components/rings-listing";
import { readWishlist, saveWishlist, type SavedItem } from "@/components/saved-items-page";
import { formatUsd } from "@/lib/currency";
import styles from "@/components/commerce-pages.module.css";

type Product = SavedItem & { category: string; type: "ring" | "earring" };
const catalog: Product[] = [
  ...ringCatalog.map((item) => ({ id: `ring:${item.slug}`, name: item.name, price: item.price, image: `/assets/${item.image}`, href: item.slug === "eternal-solis-ring" ? "/products/eternal-solis-ring" : "/collections/rings", category: item.category, type: "ring" as const })),
  ...earringCatalog.map((item, index) => ({ id: `earring:${index}:${item.name}`, name: item.name, price: item.price, image: `/assets/${item.image}`, href: "/collections/earrings", category: item.category, type: "earring" as const })),
];

export function SearchPageView({ initialQuery = "" }: { initialQuery?: string }) {
 const [query, setQuery] = useState(initialQuery);
 const [saved, setSaved] = useState<string[]>([]);
 useEffect(() => { const sync = () => setSaved(readWishlist().map((item) => item.id)); sync(); window.addEventListener("storage", sync); window.addEventListener("ohiraa-wishlist-change", sync); return () => { window.removeEventListener("storage", sync); window.removeEventListener("ohiraa-wishlist-change", sync); }; }, []);
 const results = useMemo(() => { const q = query.trim().toLowerCase(); return catalog.filter((p) => !q || `${p.name} ${p.category} ${p.type}`.toLowerCase().includes(q)); }, [query]);
 function toggle(product: Product) { const current = readWishlist(); const exists = current.some((item) => item.id === product.id); const next = exists ? current.filter((item) => item.id !== product.id) : [...current, { id: product.id, name: product.name, price: product.price, image: product.image, href: product.href }]; saveWishlist(next); setSaved(next.map((item) => item.id)); }
 return <main className={styles.page}><div className={styles.wrap}><div className={styles.crumb}><Link href="/">Home</Link>　›　Search</div><header className={styles.intro}><p className={styles.eyebrow}>A THOUGHTFUL SEARCH</p><h1 className={styles.title}>Find your piece</h1><p className={styles.description}>Search the OHIRAA ring and earring collections by design or style.</p><form className={styles.searchForm} action="/search" role="search"><label className="sr-only" htmlFor="catalog-search">Search jewellery</label><input id="catalog-search" type="search" name="q" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try “diamond”, “floral” or “hoops”…" /><button type="submit">Search　→</button></form></header><div className={styles.resultsHead}><span>{results.length} {results.length === 1 ? "piece" : "pieces"}{query.trim() ? ` for “${query.trim()}”` : " to discover"}</span><span>Rings & earrings</span></div>{results.length ? <section className={styles.resultsGrid} aria-label="Search results">{results.map((product) => { const isSaved = saved.includes(product.id); return <article className={styles.resultCard} key={product.id}><Link className={styles.resultPhoto} href={product.href}><Image src={product.image} alt={product.name} fill sizes="(max-width: 640px) 46vw, 24vw" /></Link><div className={styles.resultInfo}><p>{product.category}</p><h2>{product.name}</h2><p>{formatUsd(product.price)}</p><div className={styles.resultActions}><Link href={product.href}>View piece</Link><button type="button" aria-pressed={isSaved} onClick={() => toggle(product)}>{isSaved ? "Saved ♥" : "Save ♡"}</button></div></div></article>; })}</section> : <section className={styles.empty}><h2>No pieces found</h2><p className={styles.description}>Try a broader search such as “ring”, “gold” or “diamond”.</p></section>}</div></main>;
}
