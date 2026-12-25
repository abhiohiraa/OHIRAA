"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart-context";
import { Footer, Header } from "@/components/chrome";
import { StorefrontProductCard } from "@/components/storefront-product-card";
import { findExactProductBySlug } from "@/lib/collection-catalogs";
import { formatUsd } from "@/lib/currency";
import styles from "@/components/commerce-pages.module.css";
import productStyles from "@/components/product-pages.module.css";

export type SavedItem = { id: string; name: string; price: number; image: string; href: string };
export const WISHLIST_KEY = "ohiraa_wishlist_v1";
export function readWishlist(): SavedItem[] {
  try {
    const raw = window.localStorage.getItem(WISHLIST_KEY);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
export function saveWishlist(items: SavedItem[]) {
  window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("ohiraa-wishlist-change"));
}

function buildWhatsAppHref(item: SavedItem) {
  const message = `Hi OHIRAA, I'm interested in the ${item.name} (${formatUsd(item.price)}).`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

function resolveCatalogSlug(item: SavedItem): string {
  const colonIdx = item.id.indexOf(":");
  if (colonIdx !== -1) return item.id.slice(colonIdx + 1);
  return item.id;
}

export function SavedItemsPage() {
  const { addItem } = useCart();
  const [items, setItems] = useState<SavedItem[]>([]);

  useEffect(() => {
    const update = () => setItems(readWishlist());
    update();
    window.addEventListener("storage", update);
    window.addEventListener("ohiraa-wishlist-change", update);
    return () => {
      window.removeEventListener("storage", update);
      window.removeEventListener("ohiraa-wishlist-change", update);
    };
  }, []);

  function handleAddToCart(item: SavedItem) {
    addItem({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
    });
  }

  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className={styles.wrap}>
          <nav className={`${styles.crumb} site-breadcrumb`} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">›</span>
            <span>Wishlist</span>
          </nav>
          <header className={styles.intro}>
            <p className={styles.eyebrow}>SAVED FOR ANOTHER MOMENT</p>
            <h1 className={styles.title}>Your wishlist</h1>
            <p className={styles.description}>Keep the pieces you love close while you decide what feels right.</p>
          </header>
          {items.length ? (
            <section className={`${productStyles.productGrid} ${productStyles.wishlistProductGrid}`} aria-label="Saved jewellery">
              {items.map((item, index) => {
                const productSlug = resolveCatalogSlug(item);
                const catalogMatch = findExactProductBySlug(productSlug);
                return (
                  <StorefrontProductCard
                    key={item.id}
                    product={{
                      id: productSlug,
                      name: item.name,
                      price: item.price,
                      image: item.image,
                      href: item.href,
                      studio: catalogMatch?.studio,
                    }}
                    wishlistItemId={item.id}
                    priority={index < 4}
                    hoverActions={
                      <>
                        <button
                          type="button"
                          className={productStyles.cardHoverAddToCart}
                          onClick={() => handleAddToCart(item)}
                        >
                          Add to Cart
                        </button>
                        <a
                          className={productStyles.cardHoverWhatsApp}
                          href={buildWhatsAppHref(item)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Enquire about ${item.name} on WhatsApp`}
                        >
                          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                            <circle cx="12" cy="12" r="10" fill="#25D366" />
                            <path d="M16.2 14.3c-.2-.1-1.3-.6-1.5-.7-.2-.1-.3-.1-.5.1-.1.2-.6.7-.7.9-.1.1-.3.2-.5.1-.2-.1-.9-.3-1.8-1.1-.7-.6-1.1-1.3-1.2-1.5-.1-.2 0-.3.1-.4.1-.1.2-.3.3-.4.1-.1.1-.2.2-.3.1-.1 0-.3 0-.4-.1-.1-.5-1.2-.7-1.6-.2-.4-.4-.4-.5-.4h-.4c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9 0 1.1.8 2.2.9 2.3.1.2 1.6 2.5 3.9 3.4.5.2 1 .4 1.3.5.5.2 1 .1 1.4.1.4-.1 1.3-.5 1.5-1 .2-.5.2-1 .1-1.1-.1-.1-.2-.2-.4-.3z" fill="#fff" />
                          </svg>
                          <span>WhatsApp</span>
                        </a>
                      </>
                    }
                  />
                );
              })}
            </section>
          ) : (
            <section className={styles.empty}>
              <p className={styles.eyebrow}>A COLLECTION OF POSSIBILITIES</p>
              <h2>Nothing saved just yet</h2>
              <p className={styles.description}>Save pieces from our collections to find them here again.</p>
              <div className={styles.links} style={{ justifyContent: "center" }}>
                <Link className={styles.button} href="/rings">Explore collections</Link>
                <Link className={styles.outlineButton} href="/search">Find a piece</Link>
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
