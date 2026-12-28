"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  getCategoryHref,
  getCategoryOrSubcategoryHref,
  isCollectionSlug,
} from "@/lib/subcategory-routes";
import styles from "./mobile-nav-drawer.module.css";

export type MobileMenuCategoryItem = {
  title: string;
  image?: string;
  alt?: string;
};

export type MobileMegaMenuMap = Record<
  string,
  {
    categories: MobileMenuCategoryItem[];
    featureImage: string;
    featureAlt: string;
    featureTitle: string;
  }
>;

export type MobileLookbookItem = {
  text: string;
  link: string;
  image: string;
  note: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  links: string[];
  megaMenus: MobileMegaMenuMap;
  priceRanges: { label: string; value: string }[];
  metalTones: { label: string; value: string; swatch: string }[];
  lookbookCollections: MobileLookbookItem[];
  slugify: (value: string) => string;
};

const categoryThumbMap: Record<string, string> = {
  Rings: "/assets/categories/rings-poster.png",
  Necklaces: "/assets/categories/necklaces-poster.png",
  Bracelets: "/assets/categories/bracelets-poster.png",
  Earrings: "/assets/categories/earrings-poster.png",
  "For Him": "/assets/categories/for-him-poster.png",
  "Look Book": "/assets/lookbook/collection/image-1.png",
};

const metalSphereGradient: Record<string, string> = {
  "yellow-gold": "radial-gradient(circle at 32% 28%, #f8e6ad 0%, #dfb860 48%, #a67c2e 100%)",
  "white-gold": "radial-gradient(circle at 32% 28%, #ffffff 0%, #e4e2de 52%, #b0aba3 100%)",
  "rose-gold": "radial-gradient(circle at 32% 28%, #f8ddd2 0%, #d99f8b 52%, #a66a58 100%)",
};

export function MobileNavDrawer({
  open,
  onClose,
  links,
  megaMenus,
  priceRanges,
  metalTones,
  lookbookCollections,
  slugify,
}: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedCategory(null);
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const isSubOpen = Boolean(selectedCategory);
  const activeSlug = selectedCategory ? slugify(selectedCategory) : "";
  const activeCollectionHref =
    selectedCategory === "Look Book"
      ? "/lookbook"
      : selectedCategory && isCollectionSlug(activeSlug)
        ? getCategoryHref(activeSlug)
        : `/${activeSlug}`;

  const handleClose = () => {
    setSelectedCategory(null);
    onClose();
  };

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Navigation menu">
      <button
        type="button"
        className={styles.backdrop}
        aria-label="Close menu"
        onClick={handleClose}
      />

      <aside className={styles.drawer}>
        <div className={styles.header}>
          <button
            type="button"
            className={styles.backBtn}
            aria-label={isSubOpen ? "Back to Menu" : "Close Menu"}
            onClick={() => (isSubOpen ? setSelectedCategory(null) : handleClose())}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
          </button>
          <h2 className={styles.title}>{selectedCategory ?? "Menu"}</h2>
          {isSubOpen && (
            <Link href={activeCollectionHref} className={styles.viewAllLink} onClick={handleClose}>
              View all
            </Link>
          )}
        </div>

        <div className={styles.viewport}>
          <div className={`${styles.track}${isSubOpen ? ` ${styles.trackSub}` : ""}`}>
            {/* View 1: Root Menu */}
            <div className={styles.pane} aria-hidden={isSubOpen}>
              <div className={styles.groupCard}>
                {links.map((label) => (
                  <button
                    key={label}
                    type="button"
                    className={styles.row}
                    onClick={() => setSelectedCategory(label)}
                  >
                    <span className={styles.rowThumb}>
                      <Image
                        src={categoryThumbMap[label] ?? "/assets/categories/rings-poster.png"}
                        alt=""
                        fill
                        sizes="44px"
                      />
                    </span>
                    <span className={styles.rowLabel}>{label}</span>
                    <span className={styles.rowChevron} aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 6l6 6-6 6" />
                      </svg>
                    </span>
                  </button>
                ))}
              </div>

              <div className={styles.utilityCard}>
                <Link href="/best-selling-jewelry" className={styles.utilityLink} onClick={handleClose}>
                  <span>Best Sellers</span>
                  <span aria-hidden="true">›</span>
                </Link>
                <Link href="/antique-old-cut-jewelry" className={styles.utilityLink} onClick={handleClose}>
                  <span>Special Offers</span>
                  <span aria-hidden="true">›</span>
                </Link>
                <Link href="/contact" className={styles.utilityLink} onClick={handleClose}>
                  <span>Contact Us</span>
                  <span aria-hidden="true">›</span>
                </Link>
                <Link href="/account" className={styles.utilityLink} onClick={handleClose}>
                  <span>My Account</span>
                  <span aria-hidden="true">›</span>
                </Link>
                <Link href="/wishlist" className={styles.utilityLink} onClick={handleClose}>
                  <span>Wishlist</span>
                  <span aria-hidden="true">›</span>
                </Link>
              </div>
            </div>

            {/* View 2: Selected Category Mega-Menu */}
            <div className={styles.pane} aria-hidden={!isSubOpen}>
              {selectedCategory === "Look Book" ? (
                <div className={styles.section}>
                  <h3 className={styles.sectionTitle}>Look Book Collections</h3>
                  <div className={styles.lookbookList}>
                    {lookbookCollections.map((item) => (
                      <Link
                        key={item.text}
                        href={item.link}
                        className={styles.lookbookCard}
                        onClick={handleClose}
                      >
                        <span className={styles.lookbookThumb}>
                          <Image src={item.image} alt={item.text} fill sizes="76px" />
                        </span>
                        <span className={styles.lookbookCopy}>
                          <strong>{item.text}</strong>
                          <span>{item.note}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                  <Link href="/lookbook" className={styles.exploreAllBtn} onClick={handleClose}>
                    Explore Look Book <span aria-hidden="true">→</span>
                  </Link>
                </div>
              ) : selectedCategory && megaMenus[selectedCategory] ? (
                <>
                  <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>Category</h3>
                    <div className={styles.tileGrid}>
                      {megaMenus[selectedCategory].categories.map((item) => {
                        const href = isCollectionSlug(activeSlug)
                          ? getCategoryOrSubcategoryHref(activeSlug, item.title)
                          : `/${activeSlug}`;
                        return (
                          <Link
                            key={item.title}
                            href={href}
                            className={styles.tile}
                            onClick={handleClose}
                          >
                            {item.image && (
                              <span className={styles.tileThumb}>
                                <Image
                                  src={`/assets/${item.image}`}
                                  alt={item.alt ?? ""}
                                  fill
                                  sizes="36px"
                                />
                              </span>
                            )}
                            <span className={styles.tileText}>{item.title}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>Price</h3>
                    <div className={styles.tileGrid}>
                      {priceRanges.map((range) => (
                        <Link
                          key={range.value}
                          href={`${activeCollectionHref}?price=${encodeURIComponent(range.value)}`}
                          className={styles.tile}
                          onClick={handleClose}
                        >
                          <span className={styles.priceIcon} aria-hidden="true">$</span>
                          <span className={styles.tileText}>{range.label}</span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>Metal Tone</h3>
                    <div className={styles.tileGrid}>
                      {metalTones.map((tone) => (
                        <Link
                          key={tone.value}
                          href={`${activeCollectionHref}?metalTone=${encodeURIComponent(tone.value)}`}
                          className={styles.tile}
                          onClick={handleClose}
                        >
                          <span
                            className={styles.metalSphere}
                            style={{ background: metalSphereGradient[tone.value] ?? tone.swatch }}
                            aria-hidden="true"
                          />
                          <span className={styles.tileText}>{tone.label}</span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  <Link href={activeCollectionHref} className={styles.exploreAllBtn} onClick={handleClose}>
                    Explore all {selectedCategory} <span aria-hidden="true">→</span>
                  </Link>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
