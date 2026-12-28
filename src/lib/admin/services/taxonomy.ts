export type CategoryStatus = "active" | "draft" | "inactive" | null;
export type TaxonomyEntry = {
  key: string;
  slug: string;
  name: string;
  parentKey: string | null;
  status: CategoryStatus;
  order: number;
  description: string;
  image: string;
  seoTitle: string;
  metaDescription: string;
  sourcePath: string | null;
  productSlugs: string[];
  filterLabels: string[];
};

export function categorySlug(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
export function validateTaxonomy(entry: TaxonomyEntry, entries: TaxonomyEntry[]): string[] {
  const errors: string[] = [];
  if (!entry.name.trim()) errors.push("Name is required.");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug)) errors.push("Use lowercase letters, numbers and hyphens for the slug.");
  if (entries.some(other => other.key !== entry.key && other.parentKey === entry.parentKey && other.slug === entry.slug)) errors.push("This slug already exists at this level.");
  if (entry.parentKey && !entries.some(other => other.key === entry.parentKey && !other.parentKey)) errors.push("Select an existing parent category.");
  if (!Number.isInteger(entry.order) || entry.order < 0) errors.push("Display order must be a nonnegative whole number.");
  return errors;
}
export function taxonomyPreviewPath(entry: TaxonomyEntry, entries: TaxonomyEntry[]): string | null {
  if (!entry.parentKey) return `/${entry.slug}`;
  const parent = entries.find(item => item.key === entry.parentKey);
  return parent ? `/${parent.slug}/${entry.slug}` : null;
}
export function canRemoveTaxonomy(entry: TaxonomyEntry, entries: TaxonomyEntry[]) {
  return !entry.sourcePath && entry.productSlugs.length === 0 && !entries.some(item => item.parentKey === entry.key);
}

