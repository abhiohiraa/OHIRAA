import type { CollectionSlug } from "./collection-catalogs";

export type JewelleryType =
  | "ring"
  | "necklace"
  | "bracelet"
  | "earring"
  | "watch"
  | "brooch"
  | "cufflinks"
  | "shirt-studs";

export type ProductAttributeKey =
  | "gross_weight"
  | "net_metal_weight"
  | "metal_color"
  | "metal_purity"
  | "metal_type"
  | "stone_type"
  | "jewelry_finish"
  | "certification"
  | "total_diamond_weight"
  | "center_stone_weight"
  | "diamond_color"
  | "diamond_clarity"
  | "diamond_count"
  | "diamond_shape"
  | "stone_setting"
  | "ring_size"
  | "ring_width"
  | "ring_length"
  | "necklace_length"
  | "necklace_width"
  | "bracelet_length"
  | "bracelet_width"
  | "earrings_length"
  | "earrings_width"
  | "earring_style"
  | "earring_back_type"
  | "single_or_pair"
  | "hoop_diameter"
  | "pair_quantity"
  | "chain_type"
  | "chain_length"
  | "chain_width"
  | "pendant_type"
  | "pendant_dimensions"
  | "clasp_type"
  | "wrist_size"
  | "bracelet_style"
  | "setting_type"
  | "band_type"
  | "setting_height"
  | "case_diameter"
  | "band_material"
  | "movement_type"
  | "water_resistance"
  | "dimensions"
  | "set_count"
  | "reference";

export type ProductSpecifications = Partial<
  Record<ProductAttributeKey, string | number | null | undefined>
>;

export type ProductOptionAxisMeta = {
  key: string;
  label?: string;
  values: string[];
};

export type ProductVariantOptions = {
  metalColors?: string[];
  metalPurities?: string[];
  diamondClarities?: string[];
  ringSize?: string[];
  necklaceLength?: string[];
  braceletLength?: string[];
  axes?: ProductOptionAxisMeta[];
};

export type ProductAttributeDefinition = {
  key: ProductAttributeKey;
  label: string;
  labelsByType?: Partial<Record<JewelleryType, string>>;
  dataType: "string" | "integer" | "decimal" | "enum";
  unit?: string;
  scope: "common" | "category";
  applicableTypes: readonly JewelleryType[];
  order: number;
  supportsVariants: boolean;
  showInAccordion: boolean;
};

const CORE_JEWELLERY_TYPES: readonly JewelleryType[] = [
  "ring",
  "necklace",
  "bracelet",
  "earring",
];

const ALL_PRODUCT_TYPES: readonly JewelleryType[] = [
  "ring",
  "necklace",
  "bracelet",
  "earring",
  "watch",
  "brooch",
  "cufflinks",
  "shirt-studs",
];

export const DEFAULT_RING_SIZES: readonly string[] = [
  "5",
  "5.5",
  "6",
  "6.5",
  "7",
  "7.5",
  "8",
  "8.5",
];

export const DEFAULT_NECKLACE_LENGTHS: readonly string[] = [
  "14 in",
  "16 in",
  "18 in",
  "20 in",
  "22 in",
];

export const DEFAULT_BRACELET_LENGTHS: readonly string[] = [
  "6 in",
  "6.5 in",
  "7 in",
  "7.5 in",
  "8 in",
];

/**
 * Authoritative attribute configuration derived from
 * "Product Attributes final.xlsx".
 */
export const PRODUCT_ATTRIBUTE_REGISTRY: readonly ProductAttributeDefinition[] = [
  {
    key: "metal_color",
    label: "Metal Color",
    dataType: "enum",
    scope: "common",
    applicableTypes: ALL_PRODUCT_TYPES,
    order: 10,
    supportsVariants: true,
    showInAccordion: true,
  },
  {
    key: "metal_purity",
    label: "Metal Purity",
    dataType: "enum",
    scope: "common",
    applicableTypes: ALL_PRODUCT_TYPES,
    order: 20,
    supportsVariants: true,
    showInAccordion: true,
  },
  {
    key: "gross_weight",
    label: "Total Weight (Gross Weight)",
    labelsByType: {
      ring: "Ring Total Weight (Gross Weight)",
      necklace: "Necklace Total Weight (Gross Weight)",
      bracelet: "Bracelet Total Weight (Gross Weight)",
      earring: "Earrings Total Weight (Gross Weight)",
    },
    dataType: "decimal",
    unit: "gm",
    scope: "common",
    applicableTypes: CORE_JEWELLERY_TYPES,
    order: 30,
    supportsVariants: true,
    showInAccordion: true,
  },
  {
    key: "net_metal_weight",
    label: "Metal Weight",
    dataType: "decimal",
    unit: "gm",
    scope: "common",
    applicableTypes: CORE_JEWELLERY_TYPES,
    order: 35,
    supportsVariants: true,
    showInAccordion: true,
  },
  {
    key: "metal_type",
    label: "Jewellery Material",
    dataType: "enum",
    scope: "common",
    applicableTypes: ALL_PRODUCT_TYPES,
    order: 36,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "stone_type",
    label: "Stone Type",
    dataType: "enum",
    scope: "common",
    applicableTypes: ALL_PRODUCT_TYPES,
    order: 37,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "jewelry_finish",
    label: "Finish",
    dataType: "enum",
    scope: "common",
    applicableTypes: ALL_PRODUCT_TYPES,
    order: 38,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "certification",
    label: "Certification",
    dataType: "enum",
    scope: "common",
    applicableTypes: ALL_PRODUCT_TYPES,
    order: 39,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "total_diamond_weight",
    label: "Total Diamond Weight [CTW]",
    dataType: "decimal",
    unit: "ct",
    scope: "common",
    applicableTypes: CORE_JEWELLERY_TYPES,
    order: 40,
    supportsVariants: true,
    showInAccordion: true,
  },
  {
    key: "center_stone_weight",
    label: "Center Stone Weight",
    dataType: "decimal",
    unit: "ct",
    scope: "common",
    applicableTypes: CORE_JEWELLERY_TYPES,
    order: 50,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "diamond_color",
    label: "Diamond Color",
    dataType: "enum",
    scope: "common",
    applicableTypes: CORE_JEWELLERY_TYPES,
    order: 60,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "diamond_clarity",
    label: "Diamond Clarity",
    dataType: "enum",
    scope: "common",
    applicableTypes: CORE_JEWELLERY_TYPES,
    order: 70,
    supportsVariants: true,
    showInAccordion: true,
  },
  {
    key: "diamond_count",
    label: "Total No of Diamonds",
    dataType: "integer",
    scope: "common",
    applicableTypes: CORE_JEWELLERY_TYPES,
    order: 80,
    supportsVariants: true,
    showInAccordion: true,
  },
  {
    key: "diamond_shape",
    label: "Diamond Shape",
    dataType: "enum",
    scope: "common",
    applicableTypes: CORE_JEWELLERY_TYPES,
    order: 90,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "stone_setting",
    label: "Stone Setting",
    dataType: "enum",
    scope: "common",
    applicableTypes: CORE_JEWELLERY_TYPES,
    order: 100,
    supportsVariants: false,
    showInAccordion: true,
  },
  // Ring-specific
  {
    key: "ring_size",
    label: "Ring Size",
    dataType: "enum",
    unit: "US",
    scope: "category",
    applicableTypes: ["ring"],
    order: 110,
    supportsVariants: true,
    showInAccordion: true,
  },
  {
    key: "ring_width",
    label: "Ring Width",
    dataType: "decimal",
    unit: "mm",
    scope: "category",
    applicableTypes: ["ring"],
    order: 120,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "ring_length",
    label: "Ring Length",
    dataType: "decimal",
    unit: "mm",
    scope: "category",
    applicableTypes: ["ring"],
    order: 130,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "setting_type",
    label: "Setting Type",
    dataType: "enum",
    scope: "category",
    applicableTypes: ["ring", "bracelet", "earring"],
    order: 135,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "band_type",
    label: "Band Type",
    dataType: "enum",
    scope: "category",
    applicableTypes: ["ring"],
    order: 136,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "setting_height",
    label: "Setting Height",
    dataType: "decimal",
    unit: "mm",
    scope: "category",
    applicableTypes: ["ring"],
    order: 137,
    supportsVariants: false,
    showInAccordion: true,
  },
  // Necklace-specific
  {
    key: "necklace_length",
    label: "Necklace Length",
    dataType: "decimal",
    unit: "inches",
    scope: "category",
    applicableTypes: ["necklace"],
    order: 140,
    supportsVariants: true,
    showInAccordion: true,
  },
  {
    key: "necklace_width",
    label: "Necklace Width",
    dataType: "decimal",
    unit: "mm",
    scope: "category",
    applicableTypes: ["necklace"],
    order: 150,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "chain_type",
    label: "Chain Type",
    dataType: "enum",
    scope: "category",
    applicableTypes: ["necklace"],
    order: 151,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "chain_length",
    label: "Chain Length",
    dataType: "decimal",
    unit: "inches",
    scope: "category",
    applicableTypes: ["necklace"],
    order: 152,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "chain_width",
    label: "Chain Width",
    dataType: "decimal",
    unit: "mm",
    scope: "category",
    applicableTypes: ["necklace"],
    order: 153,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "pendant_type",
    label: "Pendant Type",
    dataType: "enum",
    scope: "category",
    applicableTypes: ["necklace"],
    order: 154,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "pendant_dimensions",
    label: "Pendant Dimensions",
    dataType: "string",
    unit: "mm",
    scope: "category",
    applicableTypes: ["necklace"],
    order: 155,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "clasp_type",
    label: "Clasp Type",
    labelsByType: { necklace: "Clasp Type", bracelet: "Clasp Type" },
    dataType: "enum",
    scope: "category",
    applicableTypes: ["necklace", "bracelet"],
    order: 156,
    supportsVariants: false,
    showInAccordion: true,
  },
  // Bracelet-specific
  {
    key: "bracelet_length",
    label: "Bracelet Length",
    dataType: "decimal",
    unit: "inches",
    scope: "category",
    applicableTypes: ["bracelet"],
    order: 160,
    supportsVariants: true,
    showInAccordion: true,
  },
  {
    key: "bracelet_width",
    label: "Bracelet Width",
    dataType: "decimal",
    unit: "mm",
    scope: "category",
    applicableTypes: ["bracelet"],
    order: 170,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "wrist_size",
    label: "Wrist Size",
    dataType: "string",
    scope: "category",
    applicableTypes: ["bracelet"],
    order: 171,
    supportsVariants: true,
    showInAccordion: true,
  },
  {
    key: "bracelet_style",
    label: "Bracelet Style",
    dataType: "enum",
    scope: "category",
    applicableTypes: ["bracelet"],
    order: 172,
    supportsVariants: false,
    showInAccordion: true,
  },
  // Earring-specific
  {
    key: "earrings_length",
    label: "Earrings Length",
    dataType: "decimal",
    unit: "mm",
    scope: "category",
    applicableTypes: ["earring"],
    order: 180,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "earrings_width",
    label: "Earrings Width",
    dataType: "decimal",
    unit: "mm",
    scope: "category",
    applicableTypes: ["earring"],
    order: 190,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "earring_style",
    label: "Earring Type",
    dataType: "enum",
    scope: "category",
    applicableTypes: ["earring"],
    order: 191,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "earring_back_type",
    label: "Earring Back Type",
    dataType: "enum",
    scope: "category",
    applicableTypes: ["earring"],
    order: 192,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "hoop_diameter",
    label: "Hoop Diameter",
    dataType: "decimal",
    unit: "mm",
    scope: "category",
    applicableTypes: ["earring"],
    order: 193,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "pair_quantity",
    label: "Pair Quantity",
    dataType: "integer",
    scope: "category",
    applicableTypes: ["earring"],
    order: 194,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "single_or_pair",
    label: "Sold As",
    dataType: "enum",
    scope: "category",
    applicableTypes: ["earring", "cufflinks"],
    order: 195,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "dimensions",
    label: "Dimensions",
    dataType: "string",
    unit: "mm",
    scope: "category",
    applicableTypes: ["brooch", "cufflinks", "shirt-studs"],
    order: 196,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "set_count",
    label: "Pieces in Set",
    dataType: "integer",
    scope: "category",
    applicableTypes: ["shirt-studs"],
    order: 197,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "case_diameter",
    label: "Case Diameter",
    dataType: "decimal",
    unit: "mm",
    scope: "category",
    applicableTypes: ["watch"],
    order: 198,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "band_material",
    label: "Band Material",
    dataType: "enum",
    scope: "category",
    applicableTypes: ["watch"],
    order: 199,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "movement_type",
    label: "Movement Type",
    dataType: "enum",
    scope: "category",
    applicableTypes: ["watch"],
    order: 200,
    supportsVariants: false,
    showInAccordion: true,
  },
  {
    key: "water_resistance",
    label: "Water Resistance",
    dataType: "string",
    scope: "category",
    applicableTypes: ["watch"],
    order: 201,
    supportsVariants: false,
    showInAccordion: true,
  },
  // Existing catalog reference SKU
  {
    key: "reference",
    label: "Reference",
    dataType: "string",
    scope: "common",
    applicableTypes: ALL_PRODUCT_TYPES,
    order: 200,
    supportsVariants: false,
    showInAccordion: true,
  },
];

export function resolveJewelleryTypeFromHierarchy(
  categorySlug?: CollectionSlug,
  subcategorySlug?: string,
): JewelleryType | undefined {
  if (!categorySlug) return undefined;
  switch (categorySlug) {
    case "rings":
      return "ring";
    case "necklaces":
      return "necklace";
    case "bracelets":
      return "bracelet";
    case "earrings":
      return "earring";
    case "for-him":
      switch (subcategorySlug) {
        case "rings":
          return "ring";
        case "bracelets":
          return "bracelet";
        case "chains-pendants":
          return "necklace";
        case "watches":
          return "watch";
        case "brooches":
          return "brooch";
        case "cufflinks":
          return "cufflinks";
        case "shirt-studs-pins":
          return "shirt-studs";
        default:
          return undefined;
      }
  }
}

export function getAttributeLabel(
  definition: ProductAttributeDefinition,
  jewelleryType?: JewelleryType,
): string {
  if (jewelleryType && definition.labelsByType?.[jewelleryType]) {
    return definition.labelsByType[jewelleryType]!;
  }
  return definition.label;
}

export function getProductAttributeDefinition(key: string): ProductAttributeDefinition | undefined {
  const rawKey = key.trim().toLowerCase().replace(/-/g, "_");
  const aliases: Record<string, ProductAttributeKey> = {
    color: "metal_color",
    colour: "metal_color",
    metal_colour: "metal_color",
    gold_karat: "metal_purity",
    karat: "metal_purity",
    purity: "metal_purity",
    size: "ring_size",
  };
  const normalizedKey = aliases[rawKey] ?? rawKey;
  return PRODUCT_ATTRIBUTE_REGISTRY.find((definition) => definition.key === normalizedKey);
}

export function formatAttributeValue(
  definition: ProductAttributeDefinition,
  rawValue: string | number | null | undefined,
): string | undefined {
  if (rawValue === null || rawValue === undefined) return undefined;
  if (typeof rawValue === "number") {
    if (!Number.isFinite(rawValue)) return undefined;
    if (!definition.unit) return String(rawValue);
    if (definition.unit === "US") return `US ${rawValue}`;
    return `${rawValue} ${definition.unit}`;
  }

  const trimmed = rawValue.trim();
  if (!trimmed) return undefined;
  const lowered = trimmed.toLowerCase();
  if (lowered === "null" || lowered === "undefined" || lowered === "nan") {
    return undefined;
  }

  if (!definition.unit) return trimmed;

  if (definition.unit === "US") {
    return /^us\b/i.test(trimmed) ? trimmed : `US ${trimmed}`;
  }

  // Avoid duplicate units (e.g., "5.06 ct" or "2 Ct/each" or "18 inch")
  const unitChecks: Record<string, RegExp> = {
    gm: /\b(gm|g|grams?)\b/i,
    ct: /\b(ct|ctw|carats?)\b/i,
    mm: /\bmm\b/i,
    inches: /\b(in|inch|inches)\b|"/i,
  };
  const pattern = unitChecks[definition.unit];
  if (pattern && pattern.test(trimmed)) {
    return trimmed;
  }

  return `${trimmed} ${definition.unit}`;
}

export type AttributeDisplayRow = {
  key: ProductAttributeKey;
  label: string;
  value: string;
};

export function buildProductDetailRows(
  jewelleryType: JewelleryType | undefined,
  specifications: ProductSpecifications | undefined,
  selectedVariants: Partial<Record<ProductAttributeKey, string | undefined>>,
): AttributeDisplayRow[] {
  const rows: AttributeDisplayRow[] = [];
  const seen = new Set<ProductAttributeKey>();

  const ordered = [...PRODUCT_ATTRIBUTE_REGISTRY].sort((a, b) => a.order - b.order);

  for (const def of ordered) {
    if (!def.showInAccordion) continue;
    if (seen.has(def.key)) continue;

    // Strictly gate attributes by actual product jewellery type.
    if (jewelleryType) {
      if (!def.applicableTypes.includes(jewelleryType)) continue;
    } else if (def.scope === "category" || !def.applicableTypes.includes("watch")) {
      // If product type is unknown, show only universally safe common attributes.
      continue;
    }

    const rawValue =
      (def.supportsVariants ? selectedVariants[def.key] : undefined) ??
      specifications?.[def.key];

    const formatted = formatAttributeValue(def, rawValue);
    if (!formatted) continue;

    seen.add(def.key);
    rows.push({
      key: def.key,
      label: getAttributeLabel(def, jewelleryType),
      value: formatted,
    });
  }

  return rows;
}

export type SizeSelectorConfig = {
  key: "ring_size" | "necklace_length" | "bracelet_length";
  label: string;
  prefix: string;
  suffix: string;
  options: string[];
};

function parseSpecList(raw: string | number | null | undefined): string[] {
  if (raw === undefined || raw === null) return [];
  return String(raw)
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export function getProductSizeSelectorConfig(
  jewelleryType: JewelleryType | undefined,
  variantOptions?: ProductVariantOptions,
  specifications?: ProductSpecifications,
): SizeSelectorConfig | null {
  switch (jewelleryType) {
    case "ring": {
      const fromSpecs = parseSpecList(specifications?.ring_size);
      const options = variantOptions?.ringSize?.length
        ? variantOptions.ringSize
        : fromSpecs.length
          ? fromSpecs
          : [...DEFAULT_RING_SIZES];
      return {
        key: "ring_size",
        label: "Ring Size",
        prefix: "US ",
        suffix: "",
        options,
      };
    }
    case "necklace": {
      const fromSpecs = parseSpecList(specifications?.necklace_length);
      const options = variantOptions?.necklaceLength?.length
        ? variantOptions.necklaceLength
        : fromSpecs.length
          ? fromSpecs
          : [...DEFAULT_NECKLACE_LENGTHS];
      return {
        key: "necklace_length",
        label: "Necklace Length",
        prefix: "",
        suffix: "",
        options,
      };
    }
    case "bracelet": {
      const fromSpecs = parseSpecList(specifications?.bracelet_length);
      const options = variantOptions?.braceletLength?.length
        ? variantOptions.braceletLength
        : fromSpecs.length
          ? fromSpecs
          : [...DEFAULT_BRACELET_LENGTHS];
      return {
        key: "bracelet_length",
        label: "Bracelet Length",
        prefix: "",
        suffix: "",
        options,
      };
    }
    default:
      return null;
  }
}

export function getSizingGuideText(jewelleryType?: JewelleryType): string {
  switch (jewelleryType) {
    case "ring":
      return "Measure the inner diameter of an existing ring that fits comfortably, or book an appointment for a private sizing check.";
    case "necklace":
      return "Use a soft measuring tape around your neckline to match your preferred chain drop, or book an appointment for styling guidance.";
    case "bracelet":
      return "Measure snugly around your wrist bone and add 0.5 to 1 inch for a comfortable drape, or visit our concierge for fitting help.";
    case "earring":
      return "Review the listed earring length and width measurements to compare drop and proportion against a favourite pair.";
    default:
      return "Need help choosing the right fit or dimensions? Contact our concierge team or book a private appointment for personalised guidance.";
  }
}
