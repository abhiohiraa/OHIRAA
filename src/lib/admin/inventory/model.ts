import type { AdminProduct } from "../services/products";
import type { CollectionSlug } from "@/lib/collection-catalogs";

export type StockStatus = "in-stock" | "low-stock" | "out-of-stock" | "unknown";
export type InventoryItem = {
  id: string; productId: string; title: string; image: string | null;
  sku: string | null; category: CollectionSlug | null; variant: string | null;
  available: number | null; reserved: number | null; threshold: number | null;
  unitCost: number | null; currency: string | null; updatedAt: string | null;
  source: "local-catalog" | "inventory";
};
export type InventorySummary = {
  trackedItems: number | null; available: number | null; lowStock: number | null;
  outOfStock: number | null; reserved: number | null; value: number | null;
};
export interface InventoryReader { list(): Promise<InventoryItem[]>; }

export function stockStatus(item: Pick<InventoryItem, "available" | "threshold">): StockStatus {
  if (item.available === null || !Number.isFinite(item.available) || item.available < 0) return "unknown";
  if (item.available === 0) return "out-of-stock";
  if (item.threshold !== null && Number.isFinite(item.threshold) && item.threshold >= 0 && item.available <= item.threshold) return "low-stock";
  return "in-stock";
}
export function inventorySummary(items: InventoryItem[]): InventorySummary {
  const tracked = items.filter(i => i.source === "inventory");
  const balances = tracked.filter(i => stockStatus(i) !== "unknown");
  const complete = tracked.length > 0 && balances.length === tracked.length;
  const thresholds = complete && tracked.every(i => i.threshold !== null && Number.isFinite(i.threshold) && i.threshold >= 0);
  const reservations = tracked.length > 0 && tracked.every(i => i.reserved !== null && Number.isFinite(i.reserved) && i.reserved >= 0);
  const costs = complete && tracked.every(i => i.unitCost !== null && Number.isFinite(i.unitCost) && i.unitCost >= 0 && i.currency === "USD");
  return {
    trackedItems: tracked.length || null,
    available: complete ? balances.reduce((sum,i) => sum + (i.available ?? 0),0) : null,
    lowStock: thresholds ? tracked.filter(i => stockStatus(i) === "low-stock").length : null,
    outOfStock: complete ? tracked.filter(i => stockStatus(i) === "out-of-stock").length : null,
    reserved: reservations ? tracked.reduce((sum,i) => sum + (i.reserved ?? 0),0) : null,
    value: costs ? tracked.reduce((sum,i) => sum + (i.available ?? 0) * (i.unitCost ?? 0),0) : null,
  };
}
export function catalogInventoryItem(product: AdminProduct): InventoryItem {
  return {
    id: `catalog:${product.id}`, productId: product.id, title: product.title,
    image: product.media.find(m => m.kind === "image")?.path ?? null,
    sku: product.sku || null, category: product.category || null, variant: null,
    available: null, reserved: null, threshold: null, unitCost: null, currency: null,
    updatedAt: null, source: "local-catalog",
  };
}
export const stockStatusLabels: Record<StockStatus, string> = {
  "in-stock": "In stock", "low-stock": "Low stock", "out-of-stock": "Out of stock", unknown: "Not recorded",
};
