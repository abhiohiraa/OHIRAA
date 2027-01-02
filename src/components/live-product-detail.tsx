"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "./cart-context";
import { formatUsd } from "@/lib/currency";
import { POLICY_SUMMARIES } from "@/lib/policies";
import { collectionLabels } from "@/lib/collection-catalogs";
import { getCategoryHref, getSubcategoryHref } from "@/lib/subcategory-routes";
import type { LiveStorefrontProduct, LiveStorefrontVariant } from "@/lib/storefront-products";
import {
  formatOptionDisplayLabel,
  getMetalSwatchStyle,
  isColorOptionKey,
  isSizeOptionKey,
  normalizeToken,
  optionAxisSortRank,
  resolveVariantMediaGallery,
} from "@/lib/product-media-resolver";
import styles from "./product-pages.module.css";

type DisplayAxis = {
  key: string;
  label: string;
  values: string[];
};

function buildOrderedAxes(product: LiveStorefrontProduct): DisplayAxis[] {
  const map = new Map<string, string[]>();
  const labelMap = new Map<string, string>();

  // 1. Seed order from saved axes metadata if available
  const savedAxes = product.variantOptions?.axes ?? [];
  for (const axis of savedAxes) {
    if (!axis.key) continue;
    if (axis.label) labelMap.set(axis.key, axis.label);
    map.set(axis.key, []);
  }

  // 2. Collect ONLY values that actually exist on enabled variants
  for (const v of product.variants) {
    for (const [k, raw] of Object.entries(v.options)) {
      const val = raw?.trim();
      if (!val) continue;
      const list = map.get(k) ?? [];
      if (!list.includes(val)) list.push(val);
      map.set(k, list);
    }
  }

  // 3. Re-order values according to saved axes ordering
  for (const axis of savedAxes) {
    const existing = map.get(axis.key);
    if (!existing || existing.length <= 1) continue;
    const order = axis.values.map(normalizeToken);
    existing.sort((a, b) => {
      const ia = order.indexOf(normalizeToken(a));
      const ib = order.indexOf(normalizeToken(b));
      if (ia === -1 && ib === -1) return 0;
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
  }

  // 4. Filter out empty axes and ring size on non-ring categories if stray
  const axes: DisplayAxis[] = [];
  for (const [key, values] of map.entries()) {
    if (values.length === 0) continue;
    if (key === "ring_size" && product.jewelleryType && product.jewelleryType !== "ring") continue;
    axes.push({
      key,
      label: formatOptionDisplayLabel(key, labelMap.get(key)),
      values,
    });
  }

  axes.sort((a, b) => optionAxisSortRank(a.key) - optionAxisSortRank(b.key));
  return axes;
}

function variantMatches(v: LiveStorefrontVariant, selection: Record<string, string>): boolean {
  return Object.entries(selection).every(([k, val]) => !val || v.options[k] === val);
}

function isVariantPurchasable(v: LiveStorefrontVariant): boolean {
  return !v.trackInventory || v.inventoryQuantity > 0 || v.continueSelling;
}

export function LiveProductDetail({ product }: { product: LiveStorefrontProduct }) {
  const { addItem } = useCart();

  const optionAxes = useMemo(() => buildOrderedAxes(product), [product]);

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() => {
    const firstAvailable = product.variants.find(isVariantPurchasable) ?? product.variants[0];
    const initial: Record<string, string> = {};
    for (const axis of optionAxes) {
      initial[axis.key] = firstAvailable?.options[axis.key] ?? axis.values[0];
    }
    return initial;
  });

  const activeVariant = useMemo(() => {
    if (!product.variants.length) return null;
    const exact = product.variants.find((v) =>
      optionAxes.every((axis) => !selectedOptions[axis.key] || v.options[axis.key] === selectedOptions[axis.key]),
    );
    return exact ?? null;
  }, [product.variants, optionAxes, selectedOptions]);

  const fallbackVariantForGallery = useMemo(() => {
    if (activeVariant) return activeVariant;
    const colorAxis = optionAxes.find((a) => isColorOptionKey(a.key));
    if (colorAxis && selectedOptions[colorAxis.key]) {
      return (
        product.variants.find((v) => v.options[colorAxis.key] === selectedOptions[colorAxis.key]) ??
        product.variants[0]
      );
    }
    return product.variants[0] ?? null;
  }, [activeVariant, optionAxes, selectedOptions, product.variants]);

  const resolvedGallery = useMemo(() => {
    return resolveVariantMediaGallery(product.media, {
      selectedOptions: activeVariant?.options ?? selectedOptions,
      variantComboKey: (activeVariant ?? fallbackVariantForGallery)?.combinationKey,
      variantImageUrl: (activeVariant ?? fallbackVariantForGallery)?.imageUrl,
    });
  }, [product.media, activeVariant, fallbackVariantForGallery, selectedOptions]);

  const images = resolvedGallery.items;

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [galleryKey, setGalleryKey] = useState("");
  const [zoomOpen, setZoomOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({ details: true, specs: true });

  const safeImageIdx = Math.min(activeImageIdx, Math.max(0, images.length - 1));
  const activeImage = images[safeImageIdx];

  useEffect(() => {
    if (!zoomOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomOpen]);

  const displayPrice = activeVariant?.price ?? fallbackVariantForGallery?.price ?? product.price;
  const displayCompare = activeVariant?.compareAtPrice ?? product.compareAtPrice;
  const displaySku = activeVariant?.sku || product.baseSku;
  const hasVariants = product.variants.length > 0;
  const variantExists = !hasVariants || Boolean(activeVariant);

  const inStock = !hasVariants
    ? !product.trackInventory || product.inventoryQuantity > 0 || product.continueSelling
    : activeVariant
      ? isVariantPurchasable(activeVariant)
      : false;

  const maxStock = hasVariants
    ? activeVariant?.trackInventory && !activeVariant.continueSelling
      ? activeVariant.inventoryQuantity
      : null
    : product.trackInventory && !product.continueSelling
      ? product.inventoryQuantity
      : null;

  function handleOptionSelect(key: string, value: string) {
    setSelectedOptions((prev) => {
      const candidate = { ...prev, [key]: value };
      const exactMatch = product.variants.find((v) => variantMatches(v, candidate));
      if (exactMatch) return candidate;

      // Preserve as many compatible selected options as possible
      const withTarget = product.variants.filter((v) => v.options[key] === value);
      if (withTarget.length === 0) return candidate;

      let best = withTarget[0];
      let bestScore = -1;
      for (const v of withTarget) {
        let score = 0;
        for (const axis of optionAxes) {
          if (axis.key !== key && v.options[axis.key] === prev[axis.key]) score += 2;
        }
        if (isVariantPurchasable(v)) score += 1;
        if (score > bestScore) {
          bestScore = score;
          best = v;
        }
      }
      const next: Record<string, string> = {};
      for (const axis of optionAxes) {
        next[axis.key] = best.options[axis.key] ?? candidate[axis.key];
      }
      return next;
    });

    if (isColorOptionKey(key)) {
      setActiveImageIdx(0);
      setGalleryKey(value);
    } else {
      setActiveImageIdx(0);
    }
    setQuantity(1);
    setAdded(false);
  }

  function isOptionValueInStock(key: string, value: string): boolean {
    const partial: Record<string, string> = { [key]: value };
    // Check compatibility with currently selected colour (if picking size/karat)
    const colorAxis = optionAxes.find((a) => isColorOptionKey(a.key));
    if (colorAxis && key !== colorAxis.key && selectedOptions[colorAxis.key]) {
      partial[colorAxis.key] = selectedOptions[colorAxis.key];
    }
    const matching = product.variants.filter((v) => variantMatches(v, partial));
    if (matching.length === 0) {
      return product.variants.some((v) => v.options[key] === value && isVariantPurchasable(v));
    }
    return matching.some(isVariantPurchasable);
  }

  function handleAddToCart() {
    if (!inStock || !variantExists) return;
    const clampedQty = maxStock !== null ? Math.min(quantity, Math.max(1, maxStock)) : quantity;
    const variantId = activeVariant?.id;
    const uniqueCartKey = variantId
      ? `${product.slug}:v:${variantId}`
      : `${product.slug}:${displaySku || "default"}`;

    addItem(
      {
        id: uniqueCartKey,
        productId: product.id,
        productSlug: product.slug,
        variantId,
        sku: displaySku || undefined,
        name: product.title,
        price: displayPrice,
        image: activeImage?.url || "/assets/categories/rings-poster.png",
        variant: optionAxes
          .map((axis) => (selectedOptions[axis.key] ? `${axis.label}: ${selectedOptions[axis.key]}` : ""))
          .filter(Boolean)
          .join(" · "),
        options: { ...selectedOptions },
      },
      clampedQty,
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2600);
  }

  // Merge base product specifications with live selected variant attributes
  const specRows = useMemo(() => {
    const merged = new Map<string, { label: string; value: string }>();
    for (const [k, val] of Object.entries(product.specifications)) {
      if (val === null || val === undefined || String(val).trim() === "") continue;
      merged.set(k, { label: formatOptionDisplayLabel(k), value: String(val) });
    }
    for (const axis of optionAxes) {
      const selectedVal = selectedOptions[axis.key];
      if (selectedVal) {
        merged.set(axis.key, { label: axis.label, value: selectedVal });
      }
    }
    if (activeVariant?.grossWeight) {
      merged.set("gross_weight", { label: "Gross Weight", value: `${activeVariant.grossWeight} g` });
    }
    if (activeVariant?.netMetalWeight) {
      merged.set("net_metal_weight", { label: "Net Metal Weight", value: `${activeVariant.netMetalWeight} g` });
    }
    if (activeVariant?.diamondWeight) {
      merged.set("total_diamond_weight", { label: "Total Diamond Weight", value: `${activeVariant.diamondWeight} ct` });
    }
    if (activeVariant?.diamondCount) {
      merged.set("diamond_count", { label: "Diamond Count", value: String(activeVariant.diamondCount) });
    }
    return Array.from(merged.entries());
  }, [product.specifications, optionAxes, selectedOptions, activeVariant]);

  return (
    <main className={`${styles.page} ${styles.productPage}`}>
      <nav className={`${styles.breadcrumb} site-breadcrumb`} aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>›</span>
        <Link href={getCategoryHref(product.categorySlug)}>
          {collectionLabels[product.categorySlug]}
        </Link>
        {product.subcategorySlug && product.subcategoryLabel && (
          <>
            <span>›</span>
            <Link href={getSubcategoryHref(product.categorySlug, product.subcategorySlug)}>
              {product.subcategoryLabel}
            </Link>
          </>
        )}
        <span>›</span>
        <span aria-current="page">{product.title}</span>
      </nav>

      <section className={styles.productDetail}>
        <div className={styles.galleryLayout}>
          {images.length > 1 && (
            <div className={styles.thumbnails} aria-label="Product images">
              {images.map((img, i) => (
                <button
                  key={`${galleryKey}-${img.url}-${i}`}
                  type="button"
                  className={i === safeImageIdx ? styles.activeThumbnail : ""}
                  onClick={() => setActiveImageIdx(i)}
                  aria-label={`View image ${i + 1}${img.alt ? `: ${img.alt}` : ""}`}
                >
                  <Image src={img.url} alt={img.alt || product.title} fill sizes="72px" unoptimized />
                </button>
              ))}
            </div>
          )}

          <div
            className={styles.heroProductImage}
            style={images.length <= 1 ? { gridColumn: "1 / -1" } : undefined}
          >
            {activeImage ? (
              <div
                key={`${galleryKey}-${activeImage.url}`}
                className={styles.liveGalleryFade}
              >
                <Image
                  src={activeImage.url}
                  alt={activeImage.alt || product.title}
                  fill
                  priority
                  sizes="(max-width: 900px) 100vw, 52vw"
                  style={{ objectFit: "cover" }}
                  unoptimized
                />
              </div>
            ) : (
              <div className={styles.empty} style={{ padding: "24px" }}>No image available</div>
            )}

            {activeImage && (
              <button
                type="button"
                className={styles.zoomButton}
                aria-label="Zoom product image"
                onClick={() => setZoomOpen(true)}
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5M11 8v6M8 11h6" strokeLinecap="round" />
                </svg>
              </button>
            )}

            {images.length > 1 && (
              <div className={styles.heroGalleryDots} aria-label="Select image">
                {images.map((img, i) => (
                  <button
                    key={`dot-${galleryKey}-${img.url}-${i}`}
                    type="button"
                    aria-label={`Image ${i + 1}`}
                    className={i === safeImageIdx ? styles.heroGalleryDotActive : ""}
                    onClick={() => setActiveImageIdx(i)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className={styles.productInfo}>
          <h1>{product.title}</h1>
          {product.shortDescription && (
            <p className={styles.productDescription}>{product.shortDescription}</p>
          )}

          <div className={styles.livePriceRow}>
            <p className={styles.detailPrice}>{formatUsd(displayPrice)}</p>
            {displayCompare && displayCompare > displayPrice && (
              <span className={styles.liveComparePrice}>{formatUsd(displayCompare)}</span>
            )}
          </div>

          <p className={styles.liveMetaLine}>
            <span className={inStock ? styles.liveStockIn : styles.liveStockOut}>
              {!variantExists
                ? "Unavailable combination"
                : inStock
                  ? maxStock !== null && maxStock <= 5
                    ? `Only ${maxStock} left in stock`
                    : "In stock"
                  : "Out of stock"}
            </span>
            {displaySku ? ` · SKU: ${displaySku}` : ""}
          </p>

          {/* Dynamic Option Selectors */}
          {optionAxes.map((axis) => {
            const isColor = isColorOptionKey(axis.key);
            const isSize = isSizeOptionKey(axis.key);
            const selectedVal = selectedOptions[axis.key] ?? "";

            // Single-colour display: show clean informational label without redundant picker
            if (isColor && axis.values.length === 1) {
              const swatch = getMetalSwatchStyle(axis.values[0]);
              return (
                <div className={styles.optionGroup} key={axis.key}>
                  <span className={styles.optionLabel}>
                    {axis.label}: <strong>{axis.values[0]}</strong>
                  </span>
                  <span className={styles.singleSwatchRow}>
                    <span
                      className={styles.metalSwatchCircle}
                      style={{ background: swatch.background, borderColor: swatch.borderColor }}
                      aria-hidden="true"
                    />
                    <span>{axis.values[0]}</span>
                  </span>
                </div>
              );
            }

            if (isColor) {
              return (
                <fieldset className={styles.optionGroup} key={axis.key}>
                  <legend>
                    {axis.label}: <strong>{selectedVal}</strong>
                  </legend>
                  <div className={styles.metalSwatchGroup} role="radiogroup" aria-label={axis.label}>
                    {axis.values.map((val) => {
                      const swatch = getMetalSwatchStyle(val);
                      const isSelected = selectedVal === val;
                      const avail = isOptionValueInStock(axis.key, val);
                      return (
                        <button
                          key={val}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          aria-label={`${val}${avail ? "" : " (out of stock)"}`}
                          title={`${val}${avail ? "" : " — Out of stock"}`}
                          className={`${styles.metalSwatchOption}${isSelected ? ` ${styles.metalSwatchActive}` : ""}${!avail ? ` ${styles.optionOutOfStock}` : ""}`}
                          onClick={() => handleOptionSelect(axis.key, val)}
                        >
                          <span
                            className={styles.metalSwatchCircle}
                            style={{ background: swatch.background, borderColor: swatch.borderColor }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              );
            }

            return (
              <fieldset className={styles.optionGroup} key={axis.key}>
                <legend>
                  {axis.label}: <strong>{selectedVal}</strong>
                </legend>
                <div className={isSize ? styles.sizeOptions : styles.karatOptions}>
                  {axis.values.map((val) => {
                    const isSelected = selectedVal === val;
                    const avail = isOptionValueInStock(axis.key, val);
                    return (
                      <button
                        key={val}
                        type="button"
                        aria-pressed={isSelected}
                        className={`${isSelected ? styles.selectedSize : ""}${!avail ? ` ${styles.optionOutOfStock}` : ""}`}
                        onClick={() => handleOptionSelect(axis.key, val)}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}

          <div className={styles.purchaseRow}>
            <div className={styles.quantity}>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <output>{quantity}</output>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => (maxStock !== null ? Math.min(Math.max(1, maxStock), q + 1) : q + 1))
                }
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
            <button
              type="button"
              className={styles.addToCart}
              disabled={!inStock || !variantExists}
              onClick={handleAddToCart}
            >
              {!variantExists ? "Unavailable" : inStock ? "Add to Bag" : "Out of Stock"}
            </button>
          </div>
          {added && <p className={styles.cartNotice} role="status">Added to your bag.</p>}

          <h2 className={styles.detailsHeading}>Description &amp; Details</h2>
          <div className={styles.accordions}>
            {product.descriptionHtml && (
              <div className={`${styles.accordionItem} ${openAccordions.details ? styles.accordionItemOpen : ""}`}>
                <button
                  type="button"
                  className={styles.accordionTrigger}
                  aria-expanded={Boolean(openAccordions.details)}
                  onClick={() => setOpenAccordions((p) => ({ ...p, details: !p.details }))}
                >
                  <span>Description</span>
                  <span className={styles.accordionPlus}>+</span>
                </button>
                <div className={styles.accordionPanel}>
                  <div className={styles.accordionPanelInner}>
                    <div dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} />
                  </div>
                </div>
              </div>
            )}

            {specRows.length > 0 && (
              <div className={`${styles.accordionItem} ${openAccordions.specs ? styles.accordionItemOpen : ""}`}>
                <button
                  type="button"
                  className={styles.accordionTrigger}
                  aria-expanded={Boolean(openAccordions.specs)}
                  onClick={() => setOpenAccordions((p) => ({ ...p, specs: !p.specs }))}
                >
                  <span>Product Details</span>
                  <span className={styles.accordionPlus}>+</span>
                </button>
                <div className={styles.accordionPanel}>
                  <div className={styles.accordionPanelInner}>
                    <dl>
                      {specRows.map(([k, row]) => (
                        <div key={k}>
                          <dt>{row.label}</dt>
                          <dd>{row.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </div>
            )}

            <div className={`${styles.accordionItem} ${openAccordions.shipping ? styles.accordionItemOpen : ""}`}>
              <button
                type="button"
                className={styles.accordionTrigger}
                aria-expanded={Boolean(openAccordions.shipping)}
                onClick={() => setOpenAccordions((p) => ({ ...p, shipping: !p.shipping }))}
              >
                <span>Shipping &amp; Delivery</span>
                <span className={styles.accordionPlus}>+</span>
              </button>
              <div className={styles.accordionPanel}>
                <div className={styles.accordionPanelInner}>
                  <p>
                    {POLICY_SUMMARIES.shipping.shortSummary}{" "}
                    <Link href={POLICY_SUMMARIES.shipping.href}>{POLICY_SUMMARIES.shipping.linkLabel}</Link>
                  </p>
                </div>
              </div>
            </div>

            <div className={`${styles.accordionItem} ${openAccordions.returns ? styles.accordionItemOpen : ""}`}>
              <button
                type="button"
                className={styles.accordionTrigger}
                aria-expanded={Boolean(openAccordions.returns)}
                onClick={() => setOpenAccordions((p) => ({ ...p, returns: !p.returns }))}
              >
                <span>Returns, Refunds &amp; Exchanges</span>
                <span className={styles.accordionPlus}>+</span>
              </button>
              <div className={styles.accordionPanel}>
                <div className={styles.accordionPanelInner}>
                  <p>
                    {POLICY_SUMMARIES.returns.shortSummary}{" "}
                    <Link href={POLICY_SUMMARIES.returns.href}>{POLICY_SUMMARIES.returns.linkLabel}</Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {zoomOpen && activeImage && (
        <div
          className={styles.liveZoomBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged product image"
          onClick={() => setZoomOpen(false)}
        >
          <div className={styles.liveZoomFrame} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className={styles.liveZoomClose}
              aria-label="Close zoom view"
              onClick={() => setZoomOpen(false)}
            >
              ×
            </button>
            <Image
              src={activeImage.url}
              alt={activeImage.alt || product.title}
              fill
              sizes="90vw"
              style={{ objectFit: "contain" }}
              unoptimized
            />
          </div>
        </div>
      )}
    </main>
  );
}
