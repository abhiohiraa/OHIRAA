import { collectionLabels, collectionMetadata, collectionCatalogs, type CollectionSlug } from "@/lib/collection-catalogs";
import { COLLECTION_SLUGS } from "@/lib/subcategory-routes";
import { PRODUCT_ATTRIBUTE_REGISTRY } from "@/lib/product-attributes";
import type { AdminProduct } from "../services/products";

export type RuleField = "category" | "subcategory" | "title" | "price" | "jewelleryType" | `attribute:${string}`;
export type RuleOperator = "equals" | "notEquals" | "contains" | "notContains" | "gt" | "lt" | "gte" | "lte" | "empty" | "notEmpty";
export type CollectionRule = { field: RuleField; operator: RuleOperator; value: string };
export type ManagedCollection = {
  id: string; title: string; slug: string; description: string;
  type: "manual" | "automatic"; status: "draft" | "active" | "inactive"; visible: boolean;
  thumbnail: string; desktopBanner: string; mobileBanner: string; alt: string;
  seoTitle: string; metaDescription: string; sort: "manual" | "price-asc" | "price-desc" | "name-asc" | "name-desc";
  productIds: string[]; rules: CollectionRule[]; match: "all" | "any";
  sourcePath?: string; updatedAt?: string;
};
export const ruleFields: { key: RuleField; label: string; numeric: boolean }[] = [
  { key: "category", label: "Category", numeric: false },
  { key: "subcategory", label: "Subcategory", numeric: false },
  { key: "title", label: "Product title", numeric: false },
  { key: "price", label: "Price", numeric: true },
  { key: "jewelleryType", label: "Jewellery type", numeric: false },
  ...PRODUCT_ATTRIBUTE_REGISTRY.map(a => ({ key: `attribute:${a.key}` as RuleField, label: a.label, numeric: a.dataType === "integer" || a.dataType === "decimal" })),
];
export const operatorLabels: Record<RuleOperator, string> = {
  equals: "Equals", notEquals: "Does not equal", contains: "Contains", notContains: "Does not contain",
  gt: "Greater than", lt: "Less than", gte: "At least", lte: "At most", empty: "Is empty", notEmpty: "Is not empty",
};
export function operatorsFor(field: RuleField): RuleOperator[] {
  return ruleFields.find(f => f.key === field)?.numeric
    ? ["equals","notEquals","gt","lt","gte","lte","empty","notEmpty"]
    : ["equals","notEquals","contains","notContains","empty","notEmpty"];
}
export function collectionSlug(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
export function emptyCollection(id: string): ManagedCollection {
  return { id, title: "", slug: "", description: "", type: "manual", status: "draft", visible: false,
    thumbnail: "", desktopBanner: "", mobileBanner: "", alt: "", seoTitle: "", metaDescription: "",
    sort: "manual", productIds: [], rules: [], match: "all" };
}
export function existingCollections(products: AdminProduct[]): ManagedCollection[] {
  return COLLECTION_SLUGS.map((slug: CollectionSlug) => ({
    ...emptyCollection(`catalog-${slug}`), title: collectionLabels[slug], slug,
    description: collectionMetadata[slug].description, seoTitle: collectionMetadata[slug].title,
    metaDescription: collectionMetadata[slug].description, status: "active", visible: true,
    sourcePath: `/${slug}`, thumbnail: `/assets/categories/${slug}-poster.png`,
    productIds: [...new Set(collectionCatalogs[slug].map(p => p.slug))].filter(id => products.some(p => p.id === id)),
  }));
}
function fieldValue(product: AdminProduct, field: RuleField): string | number | undefined {
  if (field.startsWith("attribute:")) return product.specifications[field.slice(10) as keyof typeof product.specifications] ?? undefined;
  if (field === "price") return product.price === "" ? undefined : Number(product.price);
  if (field === "category") return product.category;
  if (field === "subcategory") return product.subcategory;
  if (field === "title") return product.title;
  if (field === "jewelleryType") return product.jewelleryType;
  return undefined;
}
export function matchesRule(product: AdminProduct, rule: CollectionRule): boolean {
  if (!ruleFields.some(f => f.key === rule.field) || !operatorsFor(rule.field).includes(rule.operator)) return false;
  const raw = fieldValue(product, rule.field);
  const text = String(raw ?? "").trim().toLowerCase();
  if (rule.operator === "empty") return !text;
  if (rule.operator === "notEmpty") return Boolean(text);
  if (!text || !rule.value.trim()) return false;
  if (ruleFields.find(f => f.key === rule.field)?.numeric) {
    const a = Number(raw), b = Number(rule.value);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
    switch (rule.operator) {
      case "equals": return a === b;
      case "notEquals": return a !== b;
      case "gt": return a > b;
      case "lt": return a < b;
      case "gte": return a >= b;
      case "lte": return a <= b;
      default: return false;
    }
  }
  const value = rule.value.trim().toLowerCase();
  if (rule.operator === "equals") return text === value;
  if (rule.operator === "notEquals") return text !== value;
  if (rule.operator === "contains") return text.includes(value);
  if (rule.operator === "notContains") return !text.includes(value);
  return false;
}
export function collectionProducts(collection: ManagedCollection, products: AdminProduct[]): AdminProduct[] {
  let result = collection.type === "manual"
    ? [...new Set(collection.productIds)].flatMap(id => { const p = products.find(item => item.id === id); return p ? [p] : []; })
    : !collection.rules.length ? [] : products.filter(p => collection.match === "all"
      ? collection.rules.every(r => matchesRule(p, r)) : collection.rules.some(r => matchesRule(p, r)));
  if (collection.sort !== "manual") result = [...result].sort((a,b) =>
    collection.sort === "price-asc" ? Number(a.price)-Number(b.price) :
    collection.sort === "price-desc" ? Number(b.price)-Number(a.price) :
    collection.sort === "name-desc" ? b.title.localeCompare(a.title) : a.title.localeCompare(b.title));
  return result;
}
export function validateCollection(value: ManagedCollection, all: ManagedCollection[], products?: AdminProduct[]): string[] {
  const errors: string[] = [];
  if (!value.title.trim()) errors.push("Enter a collection title.");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.slug)) errors.push("Use lowercase letters, numbers and hyphens in the slug.");
  if (all.some(c => c.id !== value.id && c.slug === value.slug)) errors.push("This collection slug is already in use.");
  if (value.type === "automatic" && (!value.rules.length || value.rules.some(r =>
    !ruleFields.some(f => f.key === r.field) || !operatorsFor(r.field).includes(r.operator) ||
    (!["empty","notEmpty"].includes(r.operator) && (!r.value.trim() ||
      (ruleFields.find(f => f.key === r.field)?.numeric && !Number.isFinite(Number(r.value)))))))) errors.push("Complete every automatic condition with a compatible operator and value.");
  if (new Set(value.productIds).size !== value.productIds.length || (products && value.productIds.some(id => !products.some(p => p.id === id)))) errors.push("Select unique existing products.");
  if (value.status === "active" && value.type === "manual" && !value.productIds.length) errors.push("Add products before marking a manual collection active.");
  if (value.visible && value.status !== "active") errors.push("Only active collections can be marked visible in the preview.");
  return errors;
}
