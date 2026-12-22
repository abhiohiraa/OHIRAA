"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { readWishlist, saveWishlist } from "@/components/saved-items-page";
import { formatUsd } from "@/lib/currency";
import styles from "./bloom-product-carousel.module.css";

type BloomProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  href: string;
  metal: string;
};

const products: BloomProduct[] = [
  {
    id: "bloom:pear-cluster-floral-ring",
    name: "Pear Cluster Floral Ring",
    category: "Ring",
    price: 1760,
    image: "/assets/lookbook/bloom/image-4.png",
    href: "/products/eternal-solis-ring?item=marquise-petal-diamond-ring",
    metal: "White Gold",
  },
  {
    id: "bloom:pear-cluster-stud-earrings",
    name: "Pear Cluster Stud Earrings",
    category: "Earrings",
    price: 1760,
    image: "/assets/lookbook/bloom/image-13.png",
    href: "/earrings?category=stud-earrings",
    metal: "White Gold",
  },
  {
    id: "bloom:pear-cluster-floral-necklace",
    name: "Pear Cluster Floral Necklace",
    category: "Necklace",
    price: 1680,
    image: "/assets/lookbook/bloom/image-6.png",
    href: "/necklaces?category=statement-necklaces",
    metal: "White Gold",
  },
  {
    id: "bloom:pear-floral-statement-ring",
    name: "Pear Floral Statement Ring",
    category: "Ring",
    price: 1760,
    image: "/assets/lookbook/bloom/image-14.png",
    href: "/products/eternal-solis-ring?item=bloom-cluster-diamond-ring",
    metal: "White Gold",
  },
];

export function BloomProductCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    const syncWishlist = () => setSavedIds(readWishlist().map((item) => item.id));
    syncWishlist();
    window.addEventListener("storage", syncWishlist);
    window.addEventListener("ohiraa-wishlist-change", syncWishlist);
    return () => {
      window.removeEventListener("storage", syncWishlist);
      window.removeEventListener("ohiraa-wishlist-change", syncWishlist);
    };
  }, []);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener("resize", updateScrollState);
    return () => window.removeEventListener("resize", updateScrollState);
  }, [updateScrollState]);

  function move(direction: number) {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(260, Math.round(el.clientWidth * 0.7));
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  }

  function toggleWishlist(product: BloomProduct) {
    const current = readWishlist();
    const exists = current.some((item) => item.id === product.id);
    const next = exists
      ? current.filter((item) => item.id !== product.id)
      : [...current, { id: product.id, name: product.name, price: product.price, image: product.image, href: product.href }];
    saveWishlist(next);
    setSavedIds(next.map((item) => item.id));
  }

  return (
    <section className={styles.section} aria-labelledby="bloom-products-title">
      <header className={styles.header}>
        <p className={styles.eyebrow}>OHIRAA · Editorial Edit</p>
        <div className={styles.headingRow}>
          <span className={styles.rule} aria-hidden="true" />
          <h2 id="bloom-products-title" className={styles.heading}>The Bloom Collection</h2>
          <span className={styles.rule} aria-hidden="true" />
        </div>
        <p className={styles.subtitle}>
          Floral-inspired lab-grown diamond silhouettes crafted for quiet, luminous poise.
        </p>
      </header>

      <div className={styles.trackWrap}>
        <button
          className={`${styles.arrow} ${styles.arrowPrev}`}
          type="button"
          aria-label="Previous Bloom pieces"
          disabled={!canPrev}
          onClick={() => move(-1)}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        <div className={styles.grid} ref={trackRef} onScroll={updateScrollState}>
          {products.map((product) => {
            const isSaved = savedIds.includes(product.id);
            return (
              <article className={styles.card} key={product.id}>
                <div className={styles.mediaWrap}>
                  <Link href={product.href} className={styles.imageLink} aria-label={`View ${product.name}`}>
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 46vw, (max-width: 900px) 40vw, 23vw"
                      className={styles.image}
                    />
                  </Link>
                  <button
                    type="button"
                    className={styles.wishlistBtn}
                    aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
                    aria-pressed={isSaved}
                    onClick={() => toggleWishlist(product)}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path
                        d="M20.8 8.7c0 5.1-8.8 10-8.8 10s-8.8-4.9-8.8-10a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z"
                        fill={isSaved ? "currentColor" : "none"}
                      />
                    </svg>
                  </button>
                </div>

                <div className={styles.info}>
                  <p className={styles.category}>{product.category}</p>
                  <Link href={product.href} className={styles.titleLink}>
                    {product.name}
                  </Link>
                  <div className={styles.metaRow}>
                    <div className={styles.priceGroup}>
                      <span className={styles.price}>{formatUsd(product.price)}</span>
                      <span className={styles.dividerDot} aria-hidden="true">·</span>
                      <span>{product.metal}</span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <button
          className={`${styles.arrow} ${styles.arrowNext}`}
          type="button"
          aria-label="Next Bloom pieces"
          disabled={!canNext}
          onClick={() => move(1)}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>

      <div className={styles.ctaWrap}>
        <Link className={styles.cta} href="/rings">
          <span>Explore the collection</span>
          <span className={styles.ctaArrow} aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
