import { allCollectionProducts, collectionLabels, getProductPrimaryHierarchy } from "@/lib/collection-catalogs";
import { COLLECTION_SLUGS, subcategoryCatalogCategories, getCategoryHref, getSubcategoryHref } from "@/lib/subcategory-routes";
import { resolveFiltersForRoute } from "@/lib/filter-config";
import type { TaxonomyEntry } from "./taxonomy";

const heroImages: Partial<Record<(typeof COLLECTION_SLUGS)[number], string>> = {
  rings: "/assets/collections/rings-hero-poster.jpg",
  necklaces: "/assets/collections/necklaces-hero-poster.jpg",
  bracelets: "/assets/collections/bracelets-hero-poster.jpg",
  earrings: "/assets/collections/earrings-hero-poster.jpg",
};

export function localTaxonomy(): TaxonomyEntry[] {
  const products = new Map<string, Set<string>>();
  function add(key: string, slug: string) {
    const set = products.get(key) ?? new Set<string>();
    set.add(slug);
    products.set(key, set);
  }
  for (const product of allCollectionProducts) {
    const hierarchy = getProductPrimaryHierarchy(product);
    const assignments = [
      ...(hierarchy.categorySlug ? [{ category: hierarchy.categorySlug, subcategory: hierarchy.subcategorySlug }] : []),
      ...(product.additionalCategories ?? []),
      ...(product.collectionSlug ? [{ category: product.collectionSlug, subcategory: undefined }] : []),
    ];
    for (const assignment of assignments) {
      add(assignment.category, product.slug);
      if (assignment.subcategory) add(`${assignment.category}/${assignment.subcategory}`, product.slug);
    }
  }
  return COLLECTION_SLUGS.flatMap((category, order) => {
    const root: TaxonomyEntry = {
      key: category, slug: category, name: collectionLabels[category], parentKey: null,
      status: null, order, description: "", image: heroImages[category] ?? "", seoTitle: "", metaDescription: "",
      sourcePath: getCategoryHref(category), productSlugs: [...(products.get(category) ?? [])],
      filterLabels: resolveFiltersForRoute(category).map(group => group.title),
    };
    return [root, ...Object.entries(subcategoryCatalogCategories[category]).map(([slug, name], index): TaxonomyEntry => ({
      key: `${category}/${slug}`, slug, name, parentKey: category, status: null, order: index,
      description: "", image: "", seoTitle: "", metaDescription: "",
      sourcePath: getSubcategoryHref(category, slug), productSlugs: [...(products.get(`${category}/${slug}`) ?? [])],
      filterLabels: resolveFiltersForRoute(category, slug).map(group => group.title),
    }))];
  });
}

