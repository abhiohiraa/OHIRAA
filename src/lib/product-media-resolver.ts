/**
 * Shared product option helpers, metallic colour swatch definitions,
 * and 3-tier variant media inheritance resolver.
 *
 * Used identically by the Admin Variant/Media Manager, Storefront Preview,
 * and Storefront Product Detail Page so behaviour never drifts.
 */

export type ResolvableMediaItem = {
  url: string;
  alt: string;
  kind: "image" | "video";
  isFeatured?: boolean;
  variantOptionKey?: string;
  variantOptionValue?: string;
};

export type MediaResolutionSource = "variant" | "color" | "product";

export type ResolvedGalleryResult<T extends ResolvableMediaItem> = {
  items: T[];
  source: MediaResolutionSource;
  colorMatched?: string;
};

export function normalizeToken(value: string | undefined | null): string {
  return (value ?? "").trim().toLowerCase();
}

export function isColorOptionKey(key: string): boolean {
  const k = normalizeToken(key);
  return k === "metal_color" || k === "metal_colour" || k === "color" || k === "colour" || k.includes("color") || k.includes("colour");
}

export function isKaratOptionKey(key: string): boolean {
  const k = normalizeToken(key);
  return k === "metal_purity" || k === "gold_karat" || k === "karat" || k === "purity";
}

export function isSizeOptionKey(key: string): boolean {
  const k = normalizeToken(key);
  return (
    k === "ring_size" ||
    k === "size" ||
    k === "necklace_length" ||
    k === "bracelet_length" ||
    k === "chain_length"
  );
}

export function formatOptionDisplayLabel(key: string, explicitLabel?: string): string {
  if (explicitLabel?.trim()) return explicitLabel.trim();
  const map: Record<string, string> = {
    metal_color: "Metal Colour",
    metal_colour: "Metal Colour",
    metal_purity: "Gold Karat",
    gold_karat: "Gold Karat",
    ring_size: "Ring Size",
    necklace_length: "Necklace Length",
    bracelet_length: "Bracelet Length",
    diamond_clarity: "Diamond Clarity",
    diamond_color: "Diamond Colour",
    diamond_shape: "Diamond Shape",
    stone_setting: "Stone Setting",
    earring_back_type: "Earring Back",
    earring_style: "Earring Style",
  };
  const norm = normalizeToken(key);
  if (map[norm]) return map[norm];
  return key
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/** Realistic luxury metallic swatch gradients for fine jewellery options. */
export function getMetalSwatchStyle(value: string): {
  background: string;
  borderColor: string;
  label: string;
} {
  const v = normalizeToken(value);

  if (v.includes("two") && v.includes("tone")) {
    return {
      background: "linear-gradient(135deg, #e7c976 0%, #c89d3c 49%, #f4f4f2 51%, #b9bfc4 100%)",
      borderColor: "#b89c62",
      label: value,
    };
  }
  if (v.includes("rose") || v.includes("pink")) {
    return {
      background: "radial-gradient(circle at 32% 28%, #f8dbd0 0%, #dfa28b 42%, #b56f59 100%)",
      borderColor: "#b77965",
      label: value,
    };
  }
  if (v.includes("white gold") || v === "white" || v.includes("rhodium")) {
    return {
      background: "radial-gradient(circle at 32% 28%, #ffffff 0%, #e4e6e8 48%, #aeb4ba 100%)",
      borderColor: "#a7adb3",
      label: value,
    };
  }
  if (v.includes("platinum")) {
    return {
      background: "radial-gradient(circle at 32% 28%, #f7f8fa 0%, #cfd4da 50%, #8f969e 100%)",
      borderColor: "#8b929a",
      label: value,
    };
  }
  if (v.includes("silver") || v.includes("sterling")) {
    return {
      background: "radial-gradient(circle at 32% 28%, #fafafa 0%, #d8dce0 50%, #9aa1a8 100%)",
      borderColor: "#979ea5",
      label: value,
    };
  }
  if (v.includes("black") || v.includes("oxid")) {
    return {
      background: "radial-gradient(circle at 32% 28%, #6d6d70 0%, #3a3a3d 55%, #1c1c1e 100%)",
      borderColor: "#2f2f32",
      label: value,
    };
  }
  // Yellow Gold / default gold
  if (v.includes("yellow") || v.includes("gold")) {
    return {
      background: "radial-gradient(circle at 32% 28%, #fae8b0 0%, #e0b956 44%, #ab7f25 100%)",
      borderColor: "#b38d39",
      label: value,
    };
  }
  return {
    background: "radial-gradient(circle at 32% 28%, #efe7df 0%, #d3c5b7 60%, #a59485 100%)",
    borderColor: "#a99a8c",
    label: value,
  };
}

/** Canonical sort order for option selectors: Metal Colour -> Gold Karat -> Size/Length -> others. */
export function optionAxisSortRank(key: string): number {
  if (isColorOptionKey(key)) return 0;
  if (isKaratOptionKey(key)) return 1;
  if (isSizeOptionKey(key)) return 2;
  return 3;
}

export function extractColorFromOptions(options: Record<string, string> | undefined): string | undefined {
  if (!options) return undefined;
  for (const [k, v] of Object.entries(options)) {
    if (isColorOptionKey(k) && v?.trim()) return v.trim();
  }
  return undefined;
}

export function stableComboKey(options: Record<string, string>): string {
  return JSON.stringify(
    Object.entries(options)
      .map(([k, v]) => [normalizeToken(k), normalizeToken(v)])
      .filter(([k, v]) => k && v)
      .sort(([a], [b]) => a.localeCompare(b)),
  );
}

/**
 * Resolves the active product gallery using strict 3-tier priority:
 *  1. Exact variant-specific media (`variant_option_key === 'variant_key'` matching combo key,
 *     or variant's single `imageUrl` override)
 *  2. Metal colour-specific media gallery (`isColorOptionKey(variant_option_key)` matching selected colour)
 *  3. Default product media (unassigned items first; falls back to all images only if none unassigned)
 *
 * Guarantees colour isolation: White Gold images are never shown under Yellow Gold when Yellow Gold
 * media exists.
 */
export function resolveVariantMediaGallery<T extends ResolvableMediaItem>(
  media: T[],
  options: {
    selectedOptions?: Record<string, string>;
    variantComboKey?: string;
    variantImageUrl?: string;
    includeVideos?: boolean;
  },
): ResolvedGalleryResult<T> {
  const pool = options.includeVideos ? media : media.filter((m) => m.kind === "image");
  if (pool.length === 0) {
    if (options.variantImageUrl) {
      return {
        items: [
          {
            url: options.variantImageUrl,
            alt: "",
            kind: "image",
            isFeatured: true,
          } as T,
        ],
        source: "variant",
      };
    }
    return { items: [], source: "product" };
  }

  const sortFeaturedFirst = (list: T[]) => {
    const featuredIdx = list.findIndex((m) => m.isFeatured && m.kind === "image");
    if (featuredIdx > 0) {
      return [list[featuredIdx], ...list.slice(0, featuredIdx), ...list.slice(featuredIdx + 1)];
    }
    return list;
  };

  const selectedColor = extractColorFromOptions(options.selectedOptions);
  const normColor = normalizeToken(selectedColor);
  const normCombo = options.variantComboKey
    ? options.variantComboKey
    : options.selectedOptions
      ? stableComboKey(options.selectedOptions)
      : "";

  // Tier 1: Exact variant-specific media gallery items
  const exactVariantItems = normCombo
    ? pool.filter(
        (m) =>
          normalizeToken(m.variantOptionKey) === "variant_key" &&
          m.variantOptionValue === normCombo,
      )
    : [];

  // Tier 2: Metal colour-specific media gallery
  const colorItems = normColor
    ? pool.filter(
        (m) =>
          Boolean(m.variantOptionKey) &&
          isColorOptionKey(m.variantOptionKey ?? "") &&
          normalizeToken(m.variantOptionValue) === normColor,
      )
    : [];

  // Tier 3: Unassigned default product media
  const productDefaultItems = pool.filter(
    (m) => !m.variantOptionKey && !m.variantOptionValue,
  );

  // If explicit variant gallery items exist, show them first (plus colour gallery behind only if desired?
  // Strict isolation: exact variant items take full gallery precedence.)
  if (exactVariantItems.length > 0) {
    return {
      items: sortFeaturedFirst(exactVariantItems),
      source: "variant",
      colorMatched: selectedColor,
    };
  }

  // If variant has a single imageUrl override that differs from any colour item,
  // place it first in front of that colour's gallery (or product defaults) so thumbnails stay accurate.
  if (options.variantImageUrl) {
    const matchedOverrideInPool = pool.find((m) => m.url === options.variantImageUrl);
    const belongsToAnotherColor =
      matchedOverrideInPool &&
      matchedOverrideInPool.variantOptionKey &&
      isColorOptionKey(matchedOverrideInPool.variantOptionKey) &&
      normColor &&
      normalizeToken(matchedOverrideInPool.variantOptionValue) !== normColor;

    if (!belongsToAnotherColor) {
      const baseGallery = colorItems.length > 0 ? sortFeaturedFirst(colorItems) : sortFeaturedFirst(productDefaultItems);
      const alreadyInGallery = baseGallery.findIndex((m) => m.url === options.variantImageUrl);
      if (alreadyInGallery === 0) {
        return {
          items: baseGallery,
          source: colorItems.length > 0 ? "color" : "variant",
          colorMatched: selectedColor,
        };
      }
      if (alreadyInGallery > 0) {
        return {
          items: [
            baseGallery[alreadyInGallery],
            ...baseGallery.slice(0, alreadyInGallery),
            ...baseGallery.slice(alreadyInGallery + 1),
          ],
          source: "variant",
          colorMatched: selectedColor,
        };
      }
      // Override URL not yet inside the matched colour gallery: only treat as override when
      // colour gallery doesn't explicitly contain different shots, OR prepend cleanly.
      const overrideItem: T =
        matchedOverrideInPool ??
        ({
          url: options.variantImageUrl,
          alt: "",
          kind: "image",
          isFeatured: true,
        } as T);
      return {
        items: [overrideItem, ...baseGallery.filter((m) => m.url !== options.variantImageUrl)],
        source: "variant",
        colorMatched: selectedColor,
      };
    }
  }

  if (colorItems.length > 0) {
    return {
      items: sortFeaturedFirst(colorItems),
      source: "color",
      colorMatched: selectedColor,
    };
  }

  // Fallback to default unassigned product media (never leak another colour's gallery if unassigned exists)
  if (productDefaultItems.length > 0) {
    return {
      items: sortFeaturedFirst(productDefaultItems),
      source: "product",
    };
  }

  // Final fallback if literally every image was assigned to other colours
  return {
    items: sortFeaturedFirst(pool),
    source: "product",
  };
}
