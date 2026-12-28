"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useCart } from "./cart-context";
import { formatUsd } from "@/lib/currency";
import { POLICY_SUMMARIES } from "@/lib/policies";
import { collectionLabels } from "@/lib/collection-catalogs";
import { getCategoryHref, getSubcategoryHref } from "@/lib/subcategory-routes";
import type { LiveStorefrontProduct } from "@/lib/storefront-products";
import styles from "./product-pages.module.css";

function optionLabel(key: string): string {
  const map: Record<string, string> = {
    ring_size: "Ring Size",
    metal_purity: "Gold Karat",
    metal_color: "Metal Color",
    necklace_length: "Necklace Length",
    bracelet_length: "Bracelet Length",
    diamond_clarity: "Diamond Clarity",
  };
  return map[key] ?? key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function LiveProductDetail({ product }: { product: LiveStorefrontProduct }) {
  const { addItem } = useCart();

  const optionAxes = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const v of product.variants) {
      for (const [k, val] of Object.entries(v.options)) {
        const list = map.get(k) ?? [];
        if (val && !list.includes(val)) list.push(val);
        map.set(k, list);
      }
    }
    return Array.from(map, ([key, values]) => ({ key, values }));
  }, [product.variants]);

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    optionAxes.forEach((axis) => {
      if (axis.values[0]) initial[axis.key] = axis.values[0];
    });
    return initial;
  });

  const activeVariant = useMemo(() => {
    if (!product.variants.length) return null;
    return (
      product.variants.find((v) =>
        optionAxes.every((axis) => !selectedOptions[axis.key] || v.options[axis.key] === selectedOptions[axis.key]),
      ) ?? product.variants[0]
    );
  }, [product.variants, optionAxes, selectedOptions]);

  const images = useMemo(() => {
    const base = product.media.filter((m) => m.kind === "image");
    if (!activeVariant?.imageUrl) return base;
    const matchIdx = base.findIndex((m) => m.url === activeVariant.imageUrl);
    if (matchIdx > 0) {
      return [base[matchIdx], ...base.slice(0, matchIdx), ...base.slice(matchIdx + 1)];
    }
    if (matchIdx === -1) {
      return [{ url: activeVariant.imageUrl, alt: product.title, kind: "image" as const, isFeatured: true }, ...base];
    }
    return base;
  }, [product.media, activeVariant, product.title]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({ details: true });

  const displayPrice = activeVariant?.price ?? product.price;
  const displayCompare = activeVariant?.compareAtPrice ?? product.compareAtPrice;
  const displaySku = activeVariant?.sku || product.baseSku;
  const inStock = activeVariant
    ? !activeVariant.trackInventory || activeVariant.inventoryQuantity > 0 || activeVariant.continueSelling
    : !product.trackInventory || product.inventoryQuantity > 0 || product.continueSelling;

  const activeImage = images[Math.min(activeImageIdx, Math.max(0, images.length - 1))];

  function handleOptionSelect(key: string, value: string) {
    setSelectedOptions((prev) => ({ ...prev, [key]: value }));
    setActiveImageIdx(0);
  }

  function handleAddToCart() {
    if (!inStock) return;
    addItem(
      {
        id: `${product.slug}:${activeVariant?.sku || "default"}`,
        name: product.title,
        price: displayPrice,
        image: activeImage?.url || "/assets/categories/rings-poster.png",
        variant: Object.entries(selectedOptions)
          .map(([k, v]) => `${optionLabel(k)}: ${v}`)
          .join(" · "),
      },
      quantity,
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2400);
  }

  const specRows = Object.entries(product.specifications).filter(
    ([, val]) => val !== null && val !== undefined && String(val).trim() !== "",
  );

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
          <div className={styles.thumbnails}>
            {images.map((img, i) => (
              <button
                key={`${img.url}-${i}`}
                type="button"
                className={i === activeImageIdx ? styles.activeThumbnail : ""}
                onClick={() => setActiveImageIdx(i)}
                aria-label={`View image ${i + 1}`}
              >
                <Image src={img.url} alt={img.alt} fill sizes="72px" unoptimized />
              </button>
            ))}
          </div>
          <div className={styles.heroProductImage}>
            {activeImage && (
              <Image
                src={activeImage.url}
                alt={activeImage.alt}
                fill
                priority
                sizes="(max-width: 900px) 100vw, 52vw"
                style={{ objectFit: "cover" }}
                unoptimized
              />
            )}
          </div>
        </div>

        <div className={styles.productInfo}>
          <h1>{product.title}</h1>
          {product.shortDescription && (
            <p className={styles.productDescription}>{product.shortDescription}</p>
          )}
          <div className={styles.productPriceRow}>
            <p className={styles.detailPrice}>{formatUsd(displayPrice)}</p>
            {displayCompare && displayCompare > displayPrice && (
              <span className={styles.productComparePrice}>{formatUsd(displayCompare)}</span>
            )}
          </div>
          <p className={styles.productDescription} style={{ marginTop: 0, fontSize: 12 }}>
            {inStock ? "In stock" : "Out of stock"}
            {displaySku ? ` · SKU: ${displaySku}` : ""}
          </p>

          {optionAxes.map((axis) => (
            <fieldset className={styles.optionGroup} key={axis.key}>
              <legend>
                {optionLabel(axis.key)}: <strong>{selectedOptions[axis.key]}</strong>
              </legend>
              <div className={styles.sizeOptions}>
                {axis.values.map((val) => (
                  <button
                    key={val}
                    type="button"
                    className={selectedOptions[axis.key] === val ? styles.selectedSize : ""}
                    onClick={() => handleOptionSelect(axis.key, val)}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}

          <div className={styles.purchaseRow}>
            <div className={styles.quantity}>
              <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
              <output>{quantity}</output>
              <button type="button" onClick={() => setQuantity((q) => q + 1)} aria-label="Increase quantity">+</button>
            </div>
            <button type="button" className={styles.addToCart} disabled={!inStock} onClick={handleAddToCart}>
              {inStock ? "Add to Bag" : "Out of Stock"}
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
                  onClick={() => setOpenAccordions((p) => ({ ...p, specs: !p.specs }))}
                >
                  <span>Product Details</span>
                  <span className={styles.accordionPlus}>+</span>
                </button>
                <div className={styles.accordionPanel}>
                  <div className={styles.accordionPanelInner}>
                    <dl>
                      {specRows.map(([k, val]) => (
                        <div key={k}>
                          <dt>{optionLabel(k)}</dt>
                          <dd>{String(val)}</dd>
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
    </main>
  );
}
