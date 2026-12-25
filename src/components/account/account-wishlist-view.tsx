"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart-context";
import { readWishlist, type SavedItem } from "@/components/saved-items-page";
import { StorefrontProductCard } from "@/components/storefront-product-card";
import { findExactProductBySlug } from "@/lib/collection-catalogs";
import { formatUsd } from "@/lib/currency";
import styles from "./account.module.css";
import productStyles from "@/components/product-pages.module.css";

function buildWhatsAppHref(item: SavedItem) {
  const message = `Hi OHIRAA, I'm interested in the ${item.name} (${formatUsd(item.price)}).`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function AccountWishlistView() {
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

  return (
    <>
      <header className={styles.sectionHeader}>
        <p className={styles.eyebrow}>Saved Pieces</p>
        <h1 className={styles.pageTitle}>Wishlist</h1>
        <p className={styles.pageLead}>
          Pieces you have saved to revisit, compare, or add directly to your bag.
        </p>
      </header>

      {items.length > 0 ? (
        <section className={productStyles.productGrid} aria-label="Saved jewellery">
          {items.map((item, index) => {
            const slug = item.id.includes(":") ? item.id.slice(item.id.indexOf(":") + 1) : item.id;
            const catalogMatch = findExactProductBySlug(slug);
            return (
              <StorefrontProductCard
                key={item.id}
                product={{
                  id: slug,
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
                      onClick={() =>
                        addItem({
                          id: item.id,
                          name: item.name,
                          price: item.price,
                          image: item.image,
                        })
                      }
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
        <div className={styles.emptyState}>
          <span className={styles.emptyOrnament} aria-hidden="true">◇</span>
          <p className={styles.eyebrow}>Saved For Later</p>
          <h3>Your wishlist is waiting</h3>
          <p>Save the pieces you love and return to them whenever you wish.</p>
          <Link href="/rings" className={styles.primaryBtn}>Explore Collections</Link>
        </div>
      )}
    </>
  );
}
