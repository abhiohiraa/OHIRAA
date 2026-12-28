# Products management preview

## Available routes

- /admin/products lists local storefront catalog records, deduplicated by slug using the first matching record, consistent with storefront lookup.
- /admin/products/new opens a temporary draft editor.
- /admin/products/[id] opens a local product preview using its existing slug as the identifier.

The reader in src/lib/admin/services/products.ts is read-only. Search, filtering, sorting, pagination and selection operate in the browser. Archive and bulk archive are unavailable. Draft validation does not save. Changes are lost when leaving the page, with a warning for ordinary navigation and browser unload.

The editor reuses the product attribute registry and category routes. The storefront does not record authoritative SKU, stock or publishing status. Existing variant option lists are shown as reference only, without inferring purchasable combinations. Local prices are displayed in USD by the storefront. Descriptions and SEO fields without source data start empty.

## Proposed data requirements

These are proposals for comparison with the previous project schema. No migrations or database changes were made.

| Entity | Relationship and purpose |
| --- | --- |
| products | Stable ID, unique slug, title, descriptions, status, primary category, jewellery type and SEO fields |
| categories / subcategories | Existing taxonomy declarations may be reusable. Subcategories belong to categories. |
| product_categories | Many-to-many product and category memberships, with optional subcategory association constrained to its category |
| collections / product_collections | Editorial or merchandising collections and ordered product memberships |
| product_variants | Product FK, unique SKU, actual option combination, price and currency |
| product_media / media | Ordered image or video references, alt text and featured image designation |
| filter_attributes / product_attribute_values | Reconcile existing declarations with the registry and add product relationships |
| inventory balances | Variant-linked stock and location, supplied by a later inventory phase |

Confirm live schema and existing records before selecting types, constraints, storage or migration strategy. The current local reader must be replaced with an approved database reader and separately reviewed mutation service before persistence can be enabled.

## Limitations

The Phase 1 workspace has no configured staff authorization. This preview exposes only existing public storefront catalog data and temporary client-side drafts. No server mutations are provided. Staff-only access and authorization testing remain outstanding. Do not connect private records until access is independently reviewed and configured.
