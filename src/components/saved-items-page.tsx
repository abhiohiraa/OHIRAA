"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Footer, Header } from "@/components/chrome";
import { formatUsd } from "@/lib/currency";
import styles from "@/components/commerce-pages.module.css";
export type SavedItem = { id: string; name: string; price: number; image: string; href: string };
export const WISHLIST_KEY = "ohiraa_wishlist_v1";
export function readWishlist(): SavedItem[] { try { const raw = window.localStorage.getItem(WISHLIST_KEY); const data = raw ? JSON.parse(raw) : []; return Array.isArray(data) ? data : []; } catch { return []; } }
export function saveWishlist(items: SavedItem[]) { window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(items)); window.dispatchEvent(new Event("ohiraa-wishlist-change")); }
export function SavedItemsPage() {
 const [items, setItems] = useState<SavedItem[]>([]);
 useEffect(() => { const update = () => setItems(readWishlist()); update(); window.addEventListener("storage", update); window.addEventListener("ohiraa-wishlist-change", update); return () => { window.removeEventListener("storage", update); window.removeEventListener("ohiraa-wishlist-change", update); }; }, []);
 function remove(id: string) { const next = items.filter((item) => item.id !== id); setItems(next); saveWishlist(next); }
 return <><Header /><main className={styles.page}><div className={styles.wrap}><nav className={`${styles.crumb} site-breadcrumb`} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">›</span><span>Wishlist</span></nav><header className={styles.intro}><p className={styles.eyebrow}>SAVED FOR ANOTHER MOMENT</p><h1 className={styles.title}>Your wishlist</h1><p className={styles.description}>Keep the pieces you love close while you decide what feels right.</p></header>{items.length ? <section className={styles.resultsGrid} aria-label="Saved jewellery">{items.map((item) => <article className={styles.resultCard} key={item.id}><Link href={item.href} className={styles.resultPhoto}><Image src={item.image} alt={item.name} fill sizes="(max-width: 640px) 46vw, 24vw" /></Link><div className={styles.resultInfo}><h2>{item.name}</h2><p>{formatUsd(item.price)}</p><div className={styles.resultActions}><Link href={item.href}>View piece</Link><button type="button" onClick={() => remove(item.id)}>Remove</button></div></div></article>)}</section> : <section className={styles.empty}><p className={styles.eyebrow}>A COLLECTION OF POSSIBILITIES</p><h2>Nothing saved just yet</h2><p className={styles.description}>Save pieces from search to find them here again.</p><div className={styles.links} style={{ justifyContent: "center" }}><Link className={styles.button} href="/rings">Explore collections</Link><Link className={styles.outlineButton} href="/search">Find a piece</Link></div></section>}</div></main><Footer /></>;
}
