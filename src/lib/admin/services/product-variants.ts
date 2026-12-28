import type { ProductVariantDraft } from "./products";

export type VariantAxis = { key: string; values: string[] };
export const MAX_VARIANTS = 500;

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
  return JSON.stringify(Object.entries(options).map(([k, v]) => [k.trim().toLowerCase(), v.trim().toLowerCase()])
    .filter(([k, v]) => k && v).sort(([a], [b]) => a.localeCompare(b)));
}

export function sizeRange(start: string, end: string, step: string): string[] {
  const parse = (value: string) => {
    const match = /^(\d{1,6})(?:\.(\d{1,2}))?$/.exec(value.trim());
    if (!match) throw new Error("Use nonnegative numbers with up to two decimal places.");
    return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  };
  const a = parse(start), b = parse(end), increment = parse(step);
  if (!increment || b < a || Math.floor((b - a) / increment) + 1 > MAX_VARIANTS)
    throw new Error("Check the range and step. At most 500 values are allowed.");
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
    const values = axis.values.map(v => v.trim().toLowerCase());
    if (!values.length || values.some(v => !v) || new Set(values).size !== values.length)
      throw new Error("Each option needs unique, nonempty values.");
    count *= values.length;
    if (count > MAX_VARIANTS) throw new Error("The combination count exceeds 500.");
  }
  return count;
}

export function generateCombinations(axes: VariantAxis[]): Record<string, string>[] {
  combinationCount(axes);
  return axes.reduce<Record<string, string>[]>((rows, axis) =>
    rows.flatMap(row => axis.values.map(value => ({ ...row, [axis.key.trim()]: value.trim() }))), [{}]);
}

export function variantSku(prefix: string, options: Record<string, string>, template = "{product}-{options}"): string {
  const clean = (v: string) => v.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "");
  const values = Object.entries(options).sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => clean(v)).join("-");
  return template.replaceAll("{product}", clean(prefix)).replaceAll("{options}", values || "DEFAULT")
    .replace(/-+/g, "-").replace(/^-|-$/g, "");
}

export function planVariants(existing: ProductVariantDraft[], axes: VariantAxis[], prefix: string,
  template: string, price: string, excluded: string[] = []) {
  const options = generateCombinations(axes);
  const excludedKeys = new Set(excluded);
  const existingByKey = new Map<string, ProductVariantDraft>();
  for (const row of existing) {
    const key = combinationKey(row.options);
    if (existingByKey.has(key)) throw new Error("Existing variants contain duplicate combinations.");
    existingByKey.set(key, row);
  }
  const desired = options.filter(row => !excludedKeys.has(combinationKey(row)));
  const desiredKeys = new Set(desired.map(combinationKey));
  const added = desired.filter(row => !existingByKey.has(combinationKey(row))).map(row => ({
    id: "draft:" + combinationKey(row), options: row, sku: variantSku(prefix, row, template),
    price, enabled: true, trackInventory: false, inventoryQuantity: "",
  } satisfies ProductVariantDraft));
  const removed = existing.filter(row => !desiredKeys.has(combinationKey(row.options)));
  const retained = desired.flatMap(row => {
    const found = existingByKey.get(combinationKey(row));
    return found ? [found] : [];
  });
  // Keep removed records and their metadata. They can be disabled after review.
  const rows: ProductVariantDraft[] = [...retained, ...added, ...removed.map(row => ({ ...row, enabled: false }))];
  const skus = rows.map(row => row.sku.trim().toLowerCase()).filter(Boolean);
  if (new Set(skus).size !== skus.length) throw new Error("The SKU template produces duplicate SKUs. Change the prefix or template.");
  return { added, removed, retained, rows };
}

export function adjustPrice(price: string, amount: string, mode: "fixed" | "percent"): string {
  const base = moneyMinor(price);
  const signed = amount.trim().startsWith("-") ? -BigInt(1) : BigInt(1);
  const delta = moneyMinor(amount.trim().replace(/^[+-]/, ""));
  if (base === null || delta === null) throw new Error("Enter valid amounts with up to two decimal places.");
  const change = mode === "fixed" ? signed * delta : signed * ((base * delta + BigInt(5000)) / BigInt(10000));
  return formatMinor(base + change);
}

export function validateVariant(row: ProductVariantDraft): string[] {
  const errors: string[] = [];
  const price = moneyMinor(row.price);
  if (!row.sku.trim()) errors.push("SKU is required.");
  if (price === null) errors.push("Enter a valid price with at most two decimal places.");
  if (row.compareAtPrice) {
    const compare = moneyMinor(row.compareAtPrice);
    if (compare === null || price === null || compare < price) errors.push("Compare-at price must be at least the selling price.");
  }
  if (row.trackInventory && !/^\d+$/.test(row.inventoryQuantity ?? "")) errors.push("Tracked inventory needs a nonnegative whole quantity.");
  for (const key of ["grossWeight", "netGoldWeight", "diamondWeight"] as const)
    if (row[key] && !/^\d+(?:\.\d{1,6})?$/.test(row[key]!)) errors.push("Weights must be nonnegative decimals with up to six places.");
  if (row.diamondCount && !/^\d+$/.test(row.diamondCount)) errors.push("Diamond count must be a nonnegative whole number.");
  for (const key of ["makingCharges", "otherCharges"] as const)
    if (row[key] && moneyMinor(row[key]!) === null) errors.push("Charges must be valid monetary amounts.");
  return errors;
}
