export type DiscountDraft = {
  name: string; code: string; kind: "percent" | "fixed"; value: string; minimum: string;
  start: string; end: string; scope: "all" | "category"; category: string;
};
export function validateDiscount(d: DiscountDraft): string[] {
  const errors: string[] = [];
  if (!d.name.trim() || !/^[A-Z0-9_-]+$/.test(d.code)) errors.push("Enter a name and an uppercase discount code.");
  const value = Number(d.value);
  if (!d.value || !Number.isFinite(value) || value <= 0 || (d.kind === "percent" && value > 100)) errors.push("Enter a valid discount value.");
  if (d.minimum && (!Number.isFinite(Number(d.minimum)) || Number(d.minimum) < 0)) errors.push("Enter a valid minimum purchase.");
  if (d.start && d.end && d.end < d.start) errors.push("End date must follow the start date.");
  if (d.scope === "category" && !d.category) errors.push("Choose a category.");
  return errors;
}
/** Illustrative catalog calculation only. Checkout does not use this value. */
export function previewDiscount(d: DiscountDraft, price: number): number | null {
  if (validateDiscount(d).length || !Number.isFinite(price) || price < Number(d.minimum || 0)) return null;
  const cents = Math.round(price * 100);
  const reduction = d.kind === "percent" ? Math.round(cents * Number(d.value)/100) : Math.round(Number(d.value)*100);
  return Math.min(cents,reduction)/100;
}
