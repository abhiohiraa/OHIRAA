import { PRODUCT_ATTRIBUTE_REGISTRY, resolveJewelleryTypeFromHierarchy } from "@/lib/product-attributes";
import { FILTER_ATTRIBUTES, resolveFiltersForRoute } from "@/lib/filter-config";
import { allCollectionProducts, collectionLabels } from "@/lib/collection-catalogs";
import { COLLECTION_SLUGS, subcategoryCatalogCategories } from "@/lib/subcategory-routes";
import type { AttributeAssignment, AttributeWorkspace, ManagedAttribute } from "./model";

let cachedWorkspace: AttributeWorkspace | undefined;

export function localAttributeWorkspace(): AttributeWorkspace {
  if (cachedWorkspace) return cachedWorkspace;
  const categories = COLLECTION_SLUGS.map(key => ({
    key, label: collectionLabels[key],
    children: Object.entries(subcategoryCatalogCategories[key]).map(([key, label]) => ({ key, label })),
  }));
  const attributes: ManagedAttribute[] = PRODUCT_ATTRIBUTE_REGISTRY.map(def => ({
    key: def.key, label: def.label, description: "", unit: def.unit,
    kind: def.dataType === "integer" || def.dataType === "decimal" ? (def.unit ? "measurement" : "number") : def.dataType === "enum" ? "multiple" : "text",
    active: true, order: def.order, detailVisible: def.showInAccordion, values: [], assignments: [],
    usedBy: new Set(allCollectionProducts.filter(p => p.specifications?.[def.key] != null).map(p => p.slug)).size,
    source: "registry",
  }));
  for (const category of categories) {
    const type = resolveJewelleryTypeFromHierarchy(category.key);
    for (const def of PRODUCT_ATTRIBUTE_REGISTRY) {
      if (type && def.applicableTypes.includes(type)) {
        attributes.find(a => a.key === def.key)!.assignments.push({
          category: category.key, subcategory: "", required: false, filterEnabled: false,
          detailVisible: def.showInAccordion, order: def.order,
        });
      }
    }
    for (const sub of [{ key: "" }, ...category.children]) {
      for (const group of resolveFiltersForRoute(category.key, sub.key || undefined)) {
        if (group.isInherited) continue;
        const key = group.productSpecKey && group.productSpecKey !== "price" ? group.productSpecKey : `filter_${group.key}`;
        let attribute = attributes.find(a => a.key === key);
        if (!attribute) {
          attribute = { key, label: group.title, description: "", kind: group.dataType === "enum" ? "multiple" : "number",
            active: true, order: group.displayOrder, detailVisible: false, values: [], assignments: [], usedBy: 0, source: "registry" };
          attributes.push(attribute);
        }
        attribute.filterKey = group.key;
        const existing = attribute.assignments.find(a => a.category === category.key && a.subcategory === sub.key);
        const assignment: AttributeAssignment = { category: category.key, subcategory: sub.key, required: false,
          filterEnabled: true, detailVisible: attribute.detailVisible, order: group.displayOrder,
          options: group.options.map(option => ({ value: option.value, label: option.label, active: true })) };
        if (existing) Object.assign(existing, assignment);
        else attribute.assignments.push(assignment);
        for (const option of group.options) {
          if (!attribute.values.some(v => v.value === option.value)) attribute.values.push({ value: option.value, label: option.label, active: true });
        }
      }
    }
  }
  // Counts reflect explicit source values only. Filter-only definitions may have no product values.
  for (const a of attributes) {
    if (a.key in FILTER_ATTRIBUTES && !a.filterKey) a.filterKey = a.key;
    if (!a.usedBy && a.filterKey) a.usedBy = new Set(allCollectionProducts.filter(p => p.attributes?.[a.filterKey!]?.length).map(p => p.slug)).size;
  }
  // Resolve subcategory-dependent types, including the For Him hierarchy.
  for (const category of categories) for (const sub of category.children) {
    const type = resolveJewelleryTypeFromHierarchy(category.key, sub.key);
    for (const def of PRODUCT_ATTRIBUTE_REGISTRY) {
      if (!type || !def.applicableTypes.includes(type)) continue;
      const a = attributes.find(attribute => attribute.key === def.key)!;
      if (!a.assignments.some(s => s.category === category.key && (!s.subcategory || s.subcategory === sub.key))) {
        a.assignments.push({ category: category.key, subcategory: sub.key, required: false, filterEnabled: false, detailVisible: def.showInAccordion, order: def.order });
      }
    }
  }
  return cachedWorkspace = { categories, attributes: attributes.sort((a,b) => a.order-b.order || a.label.localeCompare(b.label)) };
}

