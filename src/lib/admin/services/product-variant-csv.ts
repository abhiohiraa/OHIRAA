import type { ProductVariantDraft } from "./products";
import { combinationKey, validateVariant } from "./product-variants";

const columns = ["id", "options", "sku", "price", "compareAtPrice", "barcode", "inventoryQuantity", "trackInventory", "enabled",
  "grossWeight", "netGoldWeight", "diamondWeight", "diamondCount", "makingCharges", "otherCharges", "imagePaths"] as const;

export function exportVariants(rows: ProductVariantDraft[]): string {
  const escape = (value: string) => '"' + value.replaceAll('"', '""') + '"';
  return [columns.join(","), ...rows.map(row => columns.map(key => {
    const value = row[key];
    return escape(typeof value === "object" ? JSON.stringify(value) : String(value ?? ""));
  }).join(","))].join("\r\n");
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], field = "", quoted = false, closed = false;
  const input = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (quoted) {
      if (char === '"' && input[i + 1] === '"') { field += '"'; i++; }
      else if (char === '"') { quoted = false; closed = true; }
      else field += char;
    } else if (char === '"' && !field && !closed) quoted = true;
    else if (char === "," || char === "\n" || char === "\r") {
      row.push(field); field = ""; closed = false;
      if (char !== ",") {
        if (char === "\r" && input[i + 1] === "\n") i++;
        rows.push(row); row = [];
      }
    } else {
      if (closed || char === '"') throw new Error("Malformed CSV quoting.");
      field += char;
    }
  }
  if (quoted) throw new Error("Unclosed CSV field.");
  if (field || row.length || closed) { row.push(field); rows.push(row); }
  return rows;
}

export function importVariants(text: string): ProductVariantDraft[] {
  const [head, ...lines] = parseCsv(text);
  if (!head || head.join(",") !== columns.join(",")) throw new Error("Use the exported variant CSV format.");
  if (lines.length > 500) throw new Error("Import at most 500 variants.");
  const rows = lines.map((line, index): ProductVariantDraft => {
    if (line.length !== columns.length) throw new Error("Incorrect column count on row " + (index + 2) + ".");
    const record = Object.fromEntries(columns.map((key, i) => [key, line[i]]));
    let options: unknown, images: unknown;
    try { options = JSON.parse(record.options); images = JSON.parse(record.imagePaths || "[]"); }
    catch { throw new Error("Invalid JSON on row " + (index + 2) + "."); }
    if (!options || typeof options !== "object" || Array.isArray(options) ||
      Object.values(options).some(v => typeof v !== "string") ||
      !Array.isArray(images) || images.some(v => typeof v !== "string"))
      throw new Error("Invalid options or images on row " + (index + 2) + ".");
    if (![record.enabled, record.trackInventory].every(v => ["", "true", "false"].includes(v)))
      throw new Error("Use true or false for boolean fields.");
    const result: ProductVariantDraft = { ...record, id: record.id || undefined, sku: record.sku, price: record.price, options: options as Record<string, string>,
      imagePaths: images, enabled: record.enabled !== "false", trackInventory: record.trackInventory === "true" };
    const errors = validateVariant(result);
    if (errors.length) throw new Error("Row " + (index + 2) + ": " + errors.join(" "));
    return result;
  });
  if (new Set(rows.map(r => combinationKey(r.options))).size !== rows.length ||
    new Set(rows.map(r => r.sku.toLowerCase().trim())).size !== rows.length ||
    new Set(rows.filter(r => r.id).map(r => r.id)).size !== rows.filter(r => r.id).length)
    throw new Error("Duplicate combination, SKU or ID in CSV.");
  return rows;
}
