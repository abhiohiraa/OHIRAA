"use client";

import { useEffect, useState } from "react";
import { readWishlist, saveWishlist, type SavedItem } from "@/components/saved-items-page";
import styles from "./product-pages.module.css";

export function CollectionWishlistButton({ item }: { item: SavedItem }) {
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const sync = () => setIsSaved(readWishlist().some((savedItem) => savedItem.id === item.id));
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("ohiraa-wishlist-change", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("ohiraa-wishlist-change", sync);
    };
  }, [item.id]);

  function toggleSaved() {
    const current = readWishlist();
    const next = isSaved
      ? current.filter((savedItem) => savedItem.id !== item.id)
      : [...current, item];
    saveWishlist(next);
    setIsSaved(!isSaved);
  }

  return (
    <button
      type="button"
      className={styles.collectionWishlistButton}
      aria-label={isSaved ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
      aria-pressed={isSaved}
      onClick={toggleSaved}
    >
      <svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20.8 8.7c0 5.1-8.8 10-8.8 10s-8.8-4.9-8.8-10a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z" fill={isSaved ? "currentColor" : "none"} />
      </svg>
    </button>
  );
}
