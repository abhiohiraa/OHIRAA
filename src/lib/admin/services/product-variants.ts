import type { ProductVariantDraft } from "./products";

export type VariantAxis = { key: string; values: string[] };
export const MAX_VARIANTS = 500;
export const DEFAULT_SKU_TEMPLATE = "OH-{CAT}-{NUM}-{SIZE}-{KARAT}-{COLOR}";

const CATEGORY_CODES: Record<string, string> = {
  ring: "RNG",
  rings: "RNG",
  necklace: "NCK",
  necklaces: "NCK",
  bracelet: "BRC",
  bracelets: "BRC",
  earring: "EAR",
  earrings: "EAR",
  watch: "WTC",
  brooch: "BRC",
  cufflinks: "CFL",
  "shirt-studs": "STS",
  "for-him": "HIM",
};

const COLOR_CODES: Record<string, string> = {
  "yellow gold": "YG",
  yellow: "YG",
  gold: "YG",
  "white gold": "WG",
  white: "WG",
  "rose gold": "RG",
  rose: "RG",
  platinum: "PT",
  silver: "SL",
};

export function moneyMinor(value: string): bigint | null {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!match || match[1].length > 15) return null;
  return BigInt(match[1]) * BigInt(100) + BigInt((match[2] ?? "").padEnd(2, "0"));
}

export function formatMinor(value: bigint): string {
  if (value < BigInt(0)) throw new Error("Price cannot be negative.");
  return (value / BigInt(100)).toString() + "." + (value % BigInt(100)).toString().padStart(2, "0");
}

export function combinationKey(options: Record<string, string>): string {
  return JSON.stringify(
    Object.entries(options)
      .map(([k, v]) => [k.trim().toLowerCase(), v.trim().toLowerCase()])
      .filter(([k, v]) => k && v)
      .sort(([a], [b]) => a.localeCompare(b)),
  );
}

export function sizeRange(start: string, end: string, step: string): string[] {
  const parse = (value: string) => {
    const match = /^(\d{1,6})(?:\.(\d{1,2}))?$/.exec(value.trim());
    if (!match) throw new Error("Use nonnegative numbers with up to two decimal places.");
    return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  };
  const a = parse(start);
  const b = parse(end);
  const increment = parse(step);
  if (!increment || b < a || Math.floor((b - a) / increment) + 1 > MAX_VARIANTS) {
    throw new Error("Check the range and step. At most 500 values are allowed.");
  }
  const values: string[] = [];
  for (let n = a; n <= b; n += increment) values.push((n / 100).toString());
  return values;
}

export function combinationCount(axes: VariantAxis[]): number {
  const keys = new Set<string>();
  let count = 1;
  for (const axis of axes) {
    const key = axis.key.trim().toLowerCase();
    if (!key || keys.has(key)) throw new Error("Option names must be unique.");
    keys.add(key);
    const values = axis.values.map((v) => v.trim().toLowerCase());
    if (!values.length || values.some((v) => !v) || new Set(values).size !== values.length) {
      throw new Error("Each option needs unique, nonempty values.");
    }
    count *= values.length;
    if (count > MAX_VARIANTS) throw new Error("The combination count exceeds 500.");
  }
  return count;
}

export function generateCombinations(axes: VariantAxis[]): Record<string, string>[] {
  combinationCount(axes);
  return axes.reduce<Record<string, string>[]>(
    (rows, axis) =>
      rows.flatMap((row) => axis.values.map((value) => ({ ...row, [axis.key.trim()]: value.trim() }))),
    [{}],
  );
}

function cleanToken(v: string): string {
  return v.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function formatSizeCode(raw: string): string {
  const trimmed = raw.trim();
  if (/^\d$/.test(trimmed)) return trimmed.padStart(2, "0");
  return cleanToken(trimmed).replace(/\./g, "");
}

function formatKaratCode(raw: string): string {
  const match = /(\d+)\s*k/i.exec(raw);
  if (match) return `${match[1]}K`;
  return cleanToken(raw);
}

function formatColorCode(raw: string): string {
  const lower = raw.trim().toLowerCase();
  if (COLOR_CODES[lower]) return COLOR_CODES[lower];
  return cleanToken(raw).slice(0, 3);
}

function extractProductNumber(prefix: string): string {
  const match = /(\d+)$/.exec(prefix.trim());
  if (match) return match[1].padStart(3, "0");
  return cleanToken(prefix) || "001";
}

export function resolveCategoryCode(categoryOrType: string): string {
  return CATEGORY_CODES[categoryOrType.trim().toLowerCase()] ?? (cleanToken(categoryOrType).slice(0, 3) || "JWL");
}

function findOptionValue(options: Record<string, string>, candidates: string[]): string {
  const entries = Object.entries(options).map(([k, v]) => [k.trim().toLowerCase(), v] as const);
  for (const candidate of candidates) {
    const exact = entries.find(([k]) => k === candidate);
    if (exact) return exact[1];
  }
  for (const candidate of candidates) {
    const partial = entries.find(([k]) => k.includes(candidate));
    if (partial) return partial[1];
  }
  return "";
}

/**
 * Generates SKUs using either:
 * - OHIRAA structured format: `OH-{CAT}-{NUM}-{SIZE}-{KARAT}-{COLOR}` -> `OH-RNG-001-05-18K-YG`
 * - Legacy simple format: `{product}-{options}`
 */
export function variantSku(
  prefix: string,
  options: Record<string, string>,
  template = "{product}-{options}",
  categoryOrType = "ring",
): string {
  const sizeVal = findOptionValue(options, ["ring_size", "size", "necklace_length", "bracelet_length", "length"]);
  const karatVal = findOptionValue(options, ["metal_purity", "karat", "purity"]);
  const colorVal = findOptionValue(options, ["metal_color", "color"]);

  const orderedGeneric = Object.entries(options)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, v]) => cleanToken(v))
    .filter(Boolean)
    .join("-");

  const result = template
    .replaceAll("{product}", cleanToken(prefix) || "OH-001")
    .replaceAll("{options}", orderedGeneric || "DEFAULT")
    .replaceAll("{CAT}", resolveCategoryCode(categoryOrType))
    .replaceAll("{NUM}", extractProductNumber(prefix || "001"))
    .replaceAll("{SIZE}", sizeVal ? formatSizeCode(sizeVal) : "")
    .replaceAll("{KARAT}", karatVal ? formatKaratCode(karatVal) : "")
    .replaceAll("{COLOR}", colorVal ? formatColorCode(colorVal) : "");

  return result
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function planVariants(
  existing: ProductVariantDraft[],
  axes: VariantAxis[],
  prefix: string,
  template: string,
  price: string,
  excluded: string[] = [],
  categoryOrType = "ring",
  defaults?: { compareAtPrice?: string; costPerItem?: string; trackInventory?: boolean; inventoryQuantity?: string },
) {
  const options = generateCombinations(axes);
  const excludedKeys = new Set(excluded);
  const existingByKey = new Map<string, ProductVariantDraft>();
  for (const row of existing) {
    const key = combinationKey(row.options);
    if (existingByKey.has(key)) throw new Error("Existing variants contain duplicate combinations.");
    existingByKey.set(key, row);
  }
  const desired = options.filter((row) => !excludedKeys.has(combinationKey(row)));
  const desiredKeys = new Set(desired.map(combinationKey));
  const added = desired
    .filter((row) => !existingByKey.has(combinationKey(row)))
    .map(
      (row) =>
        ({
          id: "draft:" + combinationKey(row),
          options: row,
          sku: variantSku(prefix, row, template, categoryOrType),
          price,
          compareAtPrice: defaults?.compareAtPrice ?? "",
          costPerItem: defaults?.costPerItem ?? "",
          enabled: true,
          trackInventory: defaults?.trackInventory ?? true,
          inventoryQuantity: defaults?.inventoryQuantity ?? "0",
        }) satisfies ProductVariantDraft,
    );
  const removed = existing.filter((row) => !desiredKeys.has(combinationKey(row.options)));
  const retained = desired.flatMap((row) => {
    const found = existingByKey.get(combinationKey(row));
    return found ? [found] : [];
  });
  // Keep removed records and their metadata. They can be disabled after review.
  const rows: ProductVariantDraft[] = [...retained, ...added, ...removed.map((row) => ({ ...row, enabled: false }))];
  const skus = rows.map((row) => row.sku.trim().toLowerCase()).filter(Boolean);
  if (new Set(skus).size !== skus.length) {
    throw new Error("The SKU template produces duplicate SKUs. Change the prefix or template.");
  }
  return { added, removed, retained, rows };
}

export function adjustPrice(price: string, amount: string, mode: "set" | "fixed" | "percent"): string {
  const raw = amount.trim();
  if (mode === "set") {
    const direct = moneyMinor(raw);
    if (direct === null) throw new Error("Enter a valid price with up to two decimal places.");
    return formatMinor(direct);
  }
  const base = moneyMinor(price || "0");
  const signed = raw.startsWith("-") ? -BigInt(1) : BigInt(1);
  const delta = moneyMinor(raw.replace(/^[+-]/, ""));
  if (base === null || delta === null) throw new Error("Enter valid amounts with up to two decimal places.");
  const change = mode === "fixed" ? signed * delta : signed * ((base * delta + BigInt(5000)) / BigInt(10000));
  return formatMinor(base + change);
}

export function validateVariant(row: ProductVariantDraft): string[] {
  const errors: string[] = [];
  const price = moneyMinor(row.price);
  if (!row.sku.trim()) errors.push("SKU is required.");
  if (price === null) errors.push("Enter a valid price with up to two decimal places.");
  if (row.compareAtPrice) {
    const compare = moneyMinor(row.compareAtPrice);
    if (compare === null || price === null || compare < price) {
      errors.push("Compare-at price must be at least the selling price.");
    }
  }
  if (row.costPerItem && moneyMinor(row.costPerItem) === null) {
    errors.push("Cost must be a valid monetary amount.");
  }
  if (row.trackInventory && !/^\d+$/.test(row.inventoryQuantity ?? "")) {
    errors.push("Tracked inventory needs a nonnegative whole quantity.");
  }
  for (const key of ["grossWeight", "netGoldWeight", "diamondWeight"] as const) {
    if (row[key] && !/^\d+(?:\.\d{1,6})?$/.test(row[key]!)) {
      errors.push("Weights must be nonnegative decimals with up to six places.");
    }
  }
  if (row.diamondCount && !/^\d+$/.test(row.diamondCount)) {
    errors.push("Diamond count must be a nonnegative whole number.");
  }
  for (const key of ["makingCharges", "otherCharges"] as const) {
    if (row[key] && moneyMinor(row[key]!) === null) {
      errors.push("Charges must be valid monetary amounts.");
    }
  }
  return errors;
}
