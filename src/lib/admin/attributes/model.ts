import type { CollectionSlug } from "@/lib/collection-catalogs";

export type AttributeKind = "single" | "multiple" | "text" | "number" | "measurement" | "boolean";
export type FilterPresentation = "checkbox" | "radio" | "dropdown" | "swatch" | "range";
export type AttributeValue = { value: string; label: string; active: boolean };
export type AttributeAssignment = {
  category: CollectionSlug;
  subcategory: string;
  required: boolean;
  filterEnabled: boolean;
  detailVisible: boolean;
  order: number;
  filterLabel?: string;
  presentation?: FilterPresentation;
  showEmpty?: boolean;
  multiple?: boolean;
  options?: AttributeValue[];
};
export type ManagedAttribute = {
  key: string;
  label: string;
  description: string;
  kind: AttributeKind;
  unit?: string;
  active: boolean;
  order: number;
  detailVisible: boolean;
  values: AttributeValue[];
  assignments: AttributeAssignment[];
  filterKey?: string;
  usedBy: number;
  source: "registry" | "preview";
};
export type AttributeWorkspace = {
  attributes: ManagedAttribute[];
  categories: { key: CollectionSlug; label: string; children: { key: string; label: string }[] }[];
};

export function effectiveAssignments(attribute: ManagedAttribute, category: CollectionSlug, subcategory: string) {
  const direct = attribute.assignments.find(a => a.category === category && a.subcategory === subcategory);
  const parent = attribute.assignments.find(a => a.category === category && !a.subcategory);
  return { assignment: direct ?? parent, inherited: Boolean(subcategory && !direct && parent) };
}
export function compatiblePresentations(kind: AttributeKind, key = ""): FilterPresentation[] {
  if (kind === "number" || kind === "measurement") return ["range"];
  if (kind === "boolean" || kind === "single") return ["radio", "dropdown", "checkbox"];
  if (kind === "multiple") return /colou?r/i.test(key) ? ["checkbox", "dropdown", "radio", "swatch"] : ["checkbox", "dropdown", "radio"];
  return [];
}
export function attributeKey(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}
export function validateAttribute(draft: ManagedAttribute, all: ManagedAttribute[], originalKey?: string) {
  const errors: string[] = [];
  if (!draft.label.trim()) errors.push("Enter an attribute name.");
  if (!/^[a-z][a-z0-9_]*$/.test(draft.key)) errors.push("Use a lowercase key beginning with a letter.");
  if (all.some(a => a.key === draft.key && a.key !== originalKey)) errors.push("This attribute key already exists.");
  if (new Set(draft.values.map(v => v.value.trim().toLowerCase())).size !== draft.values.length || draft.values.some(v => !v.value.trim() || !v.label.trim())) errors.push("Value labels and keys are required and keys must be unique.");
  if (!Number.isInteger(draft.order) || draft.order < 0) errors.push("Display order must be a nonnegative integer.");
  return errors;
}

