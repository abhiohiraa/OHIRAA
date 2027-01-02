"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "./cart-context";
import { ThemedSelect, type SelectOption } from "./themed-select";
import { formatUsd } from "@/lib/currency";
import { POLICY_SUMMARIES } from "@/lib/policies";
import { collectionLabels } from "@/lib/collection-catalogs";
import { getCategoryHref, getSubcategoryHref } from "@/lib/subcategory-routes";
import type { LiveStorefrontProduct, LiveStorefrontVariant } from "@/lib/storefront-products";
import {
  buildProductDetailRows,
  getProductAttributeDefinition,
  getProductSizeSelectorConfig,
  getSizingGuideText,
  resolveJewelleryTypeFromHierarchy,
  type ProductAttributeKey,
} from "@/lib/product-attributes";
import {
  formatOptionDisplayLabel,
  getMetalSwatchStyle,
  isColorOptionKey,
  isKaratOptionKey,
  isSizeOptionKey,
  normalizeToken,
  resolveVariantMediaGallery,
} from "@/lib/product-media-resolver";
import styles from "./product-pages.module.css";

function isClarityOptionKey(key: string): boolean {
  return normalizeToken(key).includes("clarity");
}

function isRingSizeKey(key: string): boolean {
  const k = normalizeToken(key);
  return k === "ring_size" || k === "size";
}

function pdpAxisSortRank(key: string): number {
  if (isColorOptionKey(key)) return 0;
  if (isSizeOptionKey(key)) return 1;
  if (isKaratOptionKey(key)) return 2;
  if (isClarityOptionKey(key)) return 3;
  return 4;
}

function formatSizeDisplay(key: string, value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (isRingSizeKey(key)) {
    return /^us\b/i.test(trimmed) ? trimmed : `US ${trimmed}`;
  }
  return trimmed;
}

function parseSpecTokens(raw: string | number | null | undefined): string[] {
  if (raw === undefined || raw === null) return [];
  return String(raw)
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function buildWhatsAppInquiryHref(
  title: string,
  variantSummary: string,
  sku: string,
  priceLabel: string,
): string {
  const parts = [
    `Hi OHIRAA, I would like to inquire about the ${title}`,
    variantSummary ? `(${variantSummary})` : "",
    sku ? `· SKU: ${sku}` : "",
    `— ${priceLabel}.`,
  ].filter(Boolean);
  return `https://wa.me/?text=${encodeURIComponent(parts.join(" "))}`;
}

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
    const attribute = getProductAttributeDefinition(key);
    const actualType =
      product.jewelleryType ??
      resolveJewelleryTypeFromHierarchy(product.categorySlug, product.subcategorySlug);
    if (
      attribute?.scope === "category" &&
      (!actualType || !attribute.applicableTypes.includes(actualType))
    ) {
      continue;
    }
    axes.push({
      key,
      label: formatOptionDisplayLabel(key, labelMap.get(key)),
      values,
    });
  }

  axes.sort((a, b) => pdpAxisSortRank(a.key) - pdpAxisSortRank(b.key));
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
  const actualType = useMemo(
    () =>
      product.jewelleryType ??
      resolveJewelleryTypeFromHierarchy(product.categorySlug, product.subcategorySlug),
    [product.jewelleryType, product.categorySlug, product.subcategorySlug],
  );

  // Supplementary non-variant Size / Length dropdown (Ring Size, Necklace Length, Bracelet Length)
  const hasVariantSizeAxis = useMemo(
    () => optionAxes.some((axis) => isSizeOptionKey(axis.key)),
    [optionAxes],
  );
  const supplementarySizeConfig = useMemo(
    () =>
      hasVariantSizeAxis
        ? null
        : getProductSizeSelectorConfig(actualType, product.variantOptions, product.specifications),
    [hasVariantSizeAxis, actualType, product.variantOptions, product.specifications],
  );

  // Supplementary non-variant Diamond Clarity pills (VVS, VS, etc.)
  const hasVariantClarityAxis = useMemo(
    () => optionAxes.some((axis) => isClarityOptionKey(axis.key)),
    [optionAxes],
  );
  const supplementaryClarityOptions = useMemo(() => {
    if (hasVariantClarityAxis) return [];
    const fromVo = (product.variantOptions?.diamondClarities ?? []).map((v) => v.trim()).filter(Boolean);
    if (fromVo.length > 0) return fromVo;
    const fromSpec = parseSpecTokens(product.specifications?.diamond_clarity);
    if (fromSpec.length > 0) return fromSpec;
    const stoneType = String(product.specifications?.stone_type ?? "").toLowerCase();
    const hasDiamondWeight = Number(product.specifications?.total_diamond_weight ?? 0) > 0;
    const hasDiamondCount = Number(product.specifications?.diamond_count ?? 0) > 0;
    if (stoneType.includes("diamond") || hasDiamondWeight || hasDiamondCount) {
      return ["VVS", "VS"];
    }
    return [];
  }, [hasVariantClarityAxis, product.variantOptions, product.specifications]);

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() => {
    const firstAvailable = product.variants.find(isVariantPurchasable) ?? product.variants[0];
    const initial: Record<string, string> = {};
    for (const axis of optionAxes) {
      initial[axis.key] = firstAvailable?.options[axis.key] ?? axis.values[0];
    }
    return initial;
  });
  const [selectedSupplSize, setSelectedSupplSize] = useState<string>(
    () => supplementarySizeConfig?.options[0] ?? "",
  );
  const [selectedSupplClarity, setSelectedSupplClarity] = useState<string>(
    () => supplementaryClarityOptions[0] ?? "",
  );

  const effectiveSupplSize = supplementarySizeConfig
    ? (supplementarySizeConfig.options.includes(selectedSupplSize)
        ? selectedSupplSize
        : supplementarySizeConfig.options[0])
    : "";
  const effectiveSupplClarity = supplementaryClarityOptions.length
    ? (supplementaryClarityOptions.includes(selectedSupplClarity)
        ? selectedSupplClarity
        : supplementaryClarityOptions[0])
    : "";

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
  const [failedImageUrls, setFailedImageUrls] = useState<Set<string>>(() => new Set());
  const visibleImages = useMemo(
    () => images.filter((image) => !failedImageUrls.has(image.url)),
    [images, failedImageUrls],
  );

  const safeImageIdx = Math.min(activeImageIdx, Math.max(0, visibleImages.length - 1));
  const activeImage = visibleImages[safeImageIdx];

  function markImageUnavailable(url: string) {
    setFailedImageUrls((current) => {
      if (current.has(url)) return current;
      const next = new Set(current);
      next.add(url);
      return next;
    });
  }

  useEffect(() => {
    if (!zoomOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomOpen(false);
      if (visibleImages.length > 1 && e.key === "ArrowLeft") {
        e.preventDefault();
        setActiveImageIdx((i) => (Math.min(i, visibleImages.length - 1) - 1 + visibleImages.length) % visibleImages.length);
      }
      if (visibleImages.length > 1 && e.key === "ArrowRight") {
        e.preventDefault();
        setActiveImageIdx((i) => (Math.min(i, visibleImages.length - 1) + 1) % visibleImages.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomOpen, visibleImages.length]);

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
    return product.variants.some((v) => v.options[key] === value && isVariantPurchasable(v));
  }

  function hasOptionCombination(key: string, value: string): boolean {
    return product.variants.some((v) => v.options[key] === value);
  }

  const selectedSummaryParts = useMemo(() => {
    const parts: string[] = [];
    for (const axis of optionAxes) {
      const val = selectedOptions[axis.key];
      if (!val) continue;
      parts.push(
        isSizeOptionKey(axis.key)
          ? `${axis.label}: ${formatSizeDisplay(axis.key, val)}`
          : `${axis.label}: ${val}`,
      );
    }
    if (supplementarySizeConfig && effectiveSupplSize) {
      parts.push(
        `${supplementarySizeConfig.label}: ${supplementarySizeConfig.prefix}${effectiveSupplSize}${supplementarySizeConfig.suffix}`,
      );
    }
    if (effectiveSupplClarity) {
      parts.push(`Diamond Clarity: ${effectiveSupplClarity}`);
    }
    return parts;
  }, [optionAxes, selectedOptions, supplementarySizeConfig, effectiveSupplSize, effectiveSupplClarity]);

  const selectedSummaryText = selectedSummaryParts.join(" · ");
  const whatsAppHref = buildWhatsAppInquiryHref(
    product.title,
    selectedSummaryText,
    displaySku,
    formatUsd(displayPrice),
  );

  function handleAddToCart() {
    if (!inStock || !variantExists) return;
    const clampedQty = maxStock !== null ? Math.min(quantity, Math.max(1, maxStock)) : quantity;
    const variantId = activeVariant?.id;
    const supplKey = [
      supplementarySizeConfig && effectiveSupplSize
        ? `${supplementarySizeConfig.key}-${normalizeToken(effectiveSupplSize).replace(/[^a-z0-9]+/g, "-")}`
        : "",
      effectiveSupplClarity
        ? `clarity-${normalizeToken(effectiveSupplClarity).replace(/[^a-z0-9]+/g, "-")}`
        : "",
    ]
      .filter(Boolean)
      .join("-");
    const baseCartKey = variantId
      ? `${product.slug}:v:${variantId}`
      : `${product.slug}:${displaySku || "default"}`;
    const uniqueCartKey = supplKey ? `${baseCartKey}:${supplKey}` : baseCartKey;

    const mergedOptions: Record<string, string> = { ...selectedOptions };
    if (supplementarySizeConfig && effectiveSupplSize) {
      mergedOptions[supplementarySizeConfig.key] = effectiveSupplSize;
    }
    if (effectiveSupplClarity) {
      mergedOptions.diamond_clarity = effectiveSupplClarity;
    }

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
        variant: selectedSummaryText,
        options: mergedOptions,
      },
      clampedQty,
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2600);
  }

  // Merge base product specifications with live selected variant attributes
  const specRows = useMemo(() => {
    const selectedAttributes: Partial<Record<ProductAttributeKey, string | undefined>> = {};
    const customRows: { key: string; label: string; value: string }[] = [];
    for (const axis of optionAxes) {
      const value = selectedOptions[axis.key];
      if (!value) continue;
      const definition = getProductAttributeDefinition(axis.key);
      if (definition) selectedAttributes[definition.key] = value;
      else customRows.push({ key: axis.key, label: axis.label, value });
    }
    if (supplementarySizeConfig && effectiveSupplSize) {
      selectedAttributes[supplementarySizeConfig.key] = effectiveSupplSize;
    }
    if (effectiveSupplClarity) {
      selectedAttributes.diamond_clarity = effectiveSupplClarity;
    }
    if (activeVariant?.grossWeight !== undefined) selectedAttributes.gross_weight = String(activeVariant.grossWeight);
    if (activeVariant?.netMetalWeight !== undefined) selectedAttributes.net_metal_weight = String(activeVariant.netMetalWeight);
    if (activeVariant?.diamondWeight !== undefined) selectedAttributes.total_diamond_weight = String(activeVariant.diamondWeight);
    if (activeVariant?.diamondCount !== undefined) selectedAttributes.diamond_count = String(activeVariant.diamondCount);
    return [
      ...buildProductDetailRows(actualType, product.specifications, selectedAttributes),
      ...customRows,
    ];
  }, [
    actualType,
    product.specifications,
    optionAxes,
    selectedOptions,
    supplementarySizeConfig,
    effectiveSupplSize,
    effectiveSupplClarity,
    activeVariant,
  ]);
  const sizingGuideCopy = getSizingGuideText(actualType);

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
          {visibleImages.length > 1 && (
            <div className={styles.thumbnails} aria-label="Product images">
              {visibleImages.map((img, i) => (
                <button
                  key={`${galleryKey}-${img.url}-${i}`}
                  type="button"
                  className={i === safeImageIdx ? styles.activeThumbnail : ""}
                  onClick={() => setActiveImageIdx(i)}
                  aria-label={`View image ${i + 1}${img.alt ? `: ${img.alt}` : ""}`}
                >
                  <Image
                    src={img.url}
                    alt={img.alt || product.title}
                    fill
                    sizes="72px"
                    unoptimized
                    onError={() => markImageUnavailable(img.url)}
                  />
                </button>
              ))}
            </div>
          )}

          <div
            className={styles.heroProductImage}
            style={visibleImages.length <= 1 ? { gridColumn: "1 / -1" } : undefined}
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
                  onError={() => markImageUnavailable(activeImage.url)}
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

            {visibleImages.length > 1 && (
              <div className={styles.heroGalleryDots} aria-label="Select image">
                {visibleImages.map((img, i) => (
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

          {/* Dynamic Option Selectors — ordered: Metal Colour -> Size/Length dropdown -> Gold Karat -> Diamond Clarity -> Other */}
          {(() => {
            const renderAxis = (axis: DisplayAxis) => {
              const isColor = isColorOptionKey(axis.key);
              const isSize = isSizeOptionKey(axis.key);
              const selectedVal = selectedOptions[axis.key] ?? "";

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
                        const combinationExists = hasOptionCombination(axis.key, val);
                        return (
                          <button
                            key={val}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            disabled={!combinationExists}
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

              if (isSize) {
                const dropdownOptions: SelectOption[] = axis.values.map((val) => {
                  const avail = isOptionValueInStock(axis.key, val);
                  const label = formatSizeDisplay(axis.key, val);
                  return {
                    value: val,
                    label: avail ? label : `${label} — Out of stock`,
                  };
                });
                return (
                  <div className={styles.optionGroup} key={axis.key}>
                    <label
                      id={`live-${axis.key}-label`}
                      htmlFor={`live-${axis.key}-select`}
                      className={styles.optionLabel}
                    >
                      {axis.label}: <strong>{formatSizeDisplay(axis.key, selectedVal)}</strong>
                    </label>
                    <ThemedSelect
                      id={`live-${axis.key}-select`}
                      labelId={`live-${axis.key}-label`}
                      options={dropdownOptions}
                      value={selectedVal}
                      onChange={(nextVal) => handleOptionSelect(axis.key, nextVal)}
                      variant="field"
                    />
                  </div>
                );
              }

              return (
                <fieldset className={styles.optionGroup} key={axis.key}>
                  <legend>
                    {axis.label}: <strong>{selectedVal}</strong>
                  </legend>
                  <div className={styles.karatOptions}>
                    {axis.values.map((val) => {
                      const isSelected = selectedVal === val;
                      const avail = isOptionValueInStock(axis.key, val);
                      const combinationExists = hasOptionCombination(axis.key, val);
                      return (
                        <button
                          key={val}
                          type="button"
                          disabled={!combinationExists}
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
            };

            const colorAxes = optionAxes.filter((a) => pdpAxisSortRank(a.key) === 0);
            const sizeAxes = optionAxes.filter((a) => pdpAxisSortRank(a.key) === 1);
            const karatAxes = optionAxes.filter((a) => pdpAxisSortRank(a.key) === 2);
            const clarityAxes = optionAxes.filter((a) => pdpAxisSortRank(a.key) === 3);
            const otherAxes = optionAxes.filter((a) => pdpAxisSortRank(a.key) === 4);

            return (
              <>
                {colorAxes.map(renderAxis)}

                {sizeAxes.length > 0
                  ? sizeAxes.map(renderAxis)
                  : supplementarySizeConfig && effectiveSupplSize && (
                      <div className={styles.optionGroup}>
                        <label
                          id={`suppl-${supplementarySizeConfig.key}-label`}
                          htmlFor={`suppl-${supplementarySizeConfig.key}-select`}
                          className={styles.optionLabel}
                        >
                          {supplementarySizeConfig.label}:{" "}
                          <strong>
                            {supplementarySizeConfig.prefix}
                            {effectiveSupplSize}
                            {supplementarySizeConfig.suffix}
                          </strong>
                        </label>
                        <ThemedSelect
                          id={`suppl-${supplementarySizeConfig.key}-select`}
                          labelId={`suppl-${supplementarySizeConfig.key}-label`}
                          options={supplementarySizeConfig.options.map((value) => ({
                            value,
                            label: `${supplementarySizeConfig.prefix}${value}${supplementarySizeConfig.suffix}`,
                          }))}
                          value={effectiveSupplSize}
                          onChange={(nextVal) => {
                            setSelectedSupplSize(nextVal);
                            setAdded(false);
                          }}
                          variant="field"
                        />
                      </div>
                    )}

                {karatAxes.map(renderAxis)}

                {clarityAxes.length > 0
                  ? clarityAxes.map(renderAxis)
                  : supplementaryClarityOptions.length > 0 && effectiveSupplClarity && (
                      <fieldset className={styles.optionGroup}>
                        <legend>
                          Diamond Clarity: <strong>{effectiveSupplClarity}</strong>
                        </legend>
                        <div className={styles.karatOptions}>
                          {supplementaryClarityOptions.map((val) => {
                            const isSelected = effectiveSupplClarity === val;
                            return (
                              <button
                                key={val}
                                type="button"
                                aria-pressed={isSelected}
                                className={isSelected ? styles.selectedSize : ""}
                                onClick={() => {
                                  setSelectedSupplClarity(val);
                                  setAdded(false);
                                }}
                              >
                                {val}
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>
                    )}

                {otherAxes.map(renderAxis)}
              </>
            );
          })()}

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
            <a
              className={styles.whatsapp}
              href={whatsAppHref}
              target="_blank"
              rel="noreferrer"
              aria-label={`Inquire about ${product.title} on WhatsApp`}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <circle cx="12" cy="12" r="10" fill="#25D366" />
                <path
                  d="M16.2 14.3c-.2-.1-1.3-.6-1.5-.7-.2-.1-.3-.1-.5.1-.1.2-.6.7-.7.9-.1.1-.3.2-.5.1-.2-.1-.9-.3-1.8-1.1-.7-.6-1.1-1.3-1.2-1.5-.1-.2 0-.3.1-.4.1-.1.2-.3.3-.4.1-.1.1-.2.2-.3.1-.1 0-.3 0-.4-.1-.1-.5-1.2-.7-1.6-.2-.4-.4-.4-.5-.4h-.4c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9 0 1.1.8 2.2.9 2.3.1.2 1.6 2.5 3.9 3.4.5.2 1 .4 1.3.5.5.2 1 .1 1.4.1.4-.1 1.3-.5 1.5-1 .2-.5.2-1 .1-1.1-.1-.1-.2-.2-.4-.3z"
                  fill="#fff"
                />
              </svg>
              <span>WhatsApp</span>
            </a>
          </div>
          {added && (
            <p className={styles.cartNotice} role="status">
              {product.title}
              {selectedSummaryText ? ` (${selectedSummaryText})` : ""} added to your bag.
            </p>
          )}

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
                      {specRows.map((row) => (
                        <div key={row.key}>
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

            <div className={`${styles.accordionItem} ${openAccordions.sizing ? styles.accordionItemOpen : ""}`}>
              <button
                type="button"
                className={styles.accordionTrigger}
                aria-expanded={Boolean(openAccordions.sizing)}
                onClick={() => setOpenAccordions((p) => ({ ...p, sizing: !p.sizing }))}
              >
                <span>Sizing Guide</span>
                <span className={styles.accordionPlus}>+</span>
              </button>
              <div className={styles.accordionPanel}>
                <div className={styles.accordionPanelInner}>
                  <p>{sizingGuideCopy}</p>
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
            {visibleImages.length > 1 && (
              <>
                <button
                  type="button"
                  className={`${styles.liveZoomNav} ${styles.liveZoomPrev}`}
                  aria-label="Previous image"
                  onClick={() =>
                    setActiveImageIdx((safeImageIdx - 1 + visibleImages.length) % visibleImages.length)
                  }
                >
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
                <button
                  type="button"
                  className={`${styles.liveZoomNav} ${styles.liveZoomNext}`}
                  aria-label="Next image"
                  onClick={() => setActiveImageIdx((safeImageIdx + 1) % visibleImages.length)}
                >
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>
              </>
            )}
            <Image
              src={activeImage.url}
              alt={activeImage.alt || product.title}
              fill
              sizes="90vw"
              style={{ objectFit: "contain" }}
              unoptimized
              onError={() => markImageUnavailable(activeImage.url)}
            />
            {visibleImages.length > 1 && (
              <span className={styles.liveZoomCounter} aria-live="polite">
                {safeImageIdx + 1} / {visibleImages.length}
              </span>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
