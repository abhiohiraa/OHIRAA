# Product and catalog audit

All evidence below is local source. Database deployment is **Unable to verify**.

| Feature | Status | Evidence and behavior |
| --- | --- | --- |
| Names, prices, compare-at prices, images | Implemented | `src/lib/collection-catalogs.ts` defines local product records. |
| Descriptions | Partially implemented | `src/components/eternal-solis-product.tsx` renders product presentation; a general persisted description field was not established. |
| Images and video | Partially implemented | Product records have image paths; local media lives in `public/assets`. Product video management was not established. |
| Variants and sizes | Partially implemented | `src/lib/product-attributes.ts` defines option lists for metal color, purity, clarity, ring size and necklace/bracelet length. Distinct purchasable SKU combinations are not modeled in the local product type. |
| SKU and inventory | Not implemented | No SKU or stock balance in `CollectionProduct` in `src/lib/collection-catalogs.ts`. |
| Categories and subcategories | Implemented | `src/lib/subcategory-routes.ts` defines paths and hierarchy; catalog records support primary and additional category assignments. |
| Collections | Partially implemented | Category listings and editorial collections are separate concepts. `src/lib/lookbook-collections.ts` holds editorial data. No persisted merchandising collection membership established. |
| Attributes and diamond details | Implemented | `PRODUCT_ATTRIBUTE_REGISTRY` in `src/lib/product-attributes.ts` defines units, applicability and display fields including clarity, weight, shape and count. Product completeness varies. |
| Gold purity and metal type | Partially implemented | Purity and color are explicit options; filter labels and metal types are defined in `src/lib/collection-catalogs.ts`. No centralized persisted variant model verified. |
| Availability and publishing | Not implemented | No stock or draft/published lifecycle established in the local product type. |
| URLs and SEO | Implemented | `src/app/products/[slug]/page.tsx` resolves slugs and generates metadata and breadcrumbs; `src/app/sitemap.ts` derives product URLs. |

## Categories and collections
**Implemented** — `src/app/[slug]/page.tsx` selects category listing components; `src/app/[slug]/[subcategory]/page.tsx` handles nested routes. `src/lib/subcategory-routes.ts` supplies canonical paths and hierarchy helpers. Product breadcrumbs use primary hierarchy. `src/lib/filter-config.ts` defines category and subcategory filter configuration. `src/components/collection-listing.tsx` supports search, sort and URL-synced filtering with `collection-filter-drawer.tsx`.

**Partially implemented** — `for-him` overlaps jewellery types and uses fallback filters. Editorial collection pages in `src/app/lookbook` use local content. Dynamic database-backed taxonomy and merchandising are not established.

## Proposed administration
Manage product identity, descriptions, media, status, SEO, primary hierarchy and additional memberships separately. Manage actual variant combinations with SKU, price and stock. Provide category filter assignments and ordering. Preserve existing canonical URLs and aliases during migration. These are proposals, not existing features.
