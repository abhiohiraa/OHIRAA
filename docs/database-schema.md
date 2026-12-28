# OHIRAA database schema and relationship map

This is the consolidated catalog and application data model for OHIRAA. It brings together the storefront routes, product attributes, filters, local Supabase migrations, customer features, and editorial pages.

## Evidence and status

The schema is based on repository code and SQL migrations. It is **not** a verified dump of the live Supabase database: live project identity, deployed migration history, and deployed constraints have not been inspected in this session. A table appearing in a local migration means the repository declares it; it does not prove it is deployed.

The project now has a product-management migration (`20261228110000_create_product_management_system.sql`) in addition to the earlier filter, customer-account, and policy migrations. This document supersedes the older fragmented proposal and relationship notes. Before applying further database changes, inspect the live database and reconcile differences.

## Storefront surface represented by the model

| Route / area | Current project behavior | Data represented here |
| --- | --- | --- |
| `/rings`, `/necklaces`, `/bracelets`, `/earrings`, `/for-him` | Five listing routes, currently backed by local TypeScript catalogs | `categories`, `subcategories`, product membership |
| Category subroutes | Ring (5), necklace (8), bracelet (4), earring (4), and for-him (7) subcategories | `subcategories` and product-subcategory membership |
| `/products/[slug]` and Eternal Solis route | Product detail, metadata, variants and attributes; catalog-backed today | `products`, `product_variants`, attribute values, media, prices |
| Lookbook routes (`/lookbook`, Bloom, Amore, Grace) | Editorial collection stories and product showcases | Editorial content entries/blocks and product links; distinct from category taxonomy |
| Home and best sellers | Merchandising sections and featured product groups | `collections` and ordered `product_collections` memberships |
| Search and listing filters | Search, sorting, category-specific filters and URL query state | Product facts, attribute definitions/options, filter assignment/options |
| Cart, checkout, wishlist | Cart and wishlist currently use browser local storage; checkout does not submit an order | Proposed persistent cart tables; existing account wishlist table is slug/snapshot based |
| Account | Auth-backed profile, addresses, order history, certificates, returns, service requests | Existing customer-account migration tables |
| Journal, writer pages, about, policies | Local content today; policies have a dedicated versioned CMS migration | Proposed general content tables plus existing policy tables |

The category routes are taxonomy. A product can belong to multiple categories, including a category under “for him” and a matching jewellery category. Lookbooks and merchandising collections are separate concepts and must not be used as category IDs.

## ER diagram

The diagram shows the recommended core relationship shape. `categories`, `subcategories`, `collections`, `products`, `product_categories`, `product_collections`, `product_media`, `product_variants`, and `inventory_adjustments` are declared in the local product migration. Filter tables are declared in the dynamic-filter migration. The normalized attribute tables are a proposed target: current product data still has `products.specifications` and `products.variant_options` JSONB fields, while `product_attribute_values` uses the filter registry as its attribute source.

```mermaid
erDiagram
  CATEGORIES ||--o{ SUBCATEGORIES : contains
  PRODUCTS ||--o{ PRODUCT_CATEGORIES : categorized_as
  CATEGORIES ||--o{ PRODUCT_CATEGORIES : classifies
  SUBCATEGORIES ||--o{ PRODUCT_SUBCATEGORIES : classifies
  PRODUCTS ||--o{ PRODUCT_SUBCATEGORIES : placed_in
  PRODUCTS ||--o{ PRODUCT_COLLECTIONS : featured_in
  COLLECTIONS ||--o{ PRODUCT_COLLECTIONS : contains
  PRODUCTS ||--o{ PRODUCT_VARIANTS : offers
  PRODUCTS ||--o{ PRODUCT_MEDIA : illustrated_by
  PRODUCTS ||--o{ PRODUCT_PRICES : priced_at
  PRODUCT_VARIANTS o|--o{ PRODUCT_PRICES : overrides

  FILTER_ATTRIBUTES ||--o{ FILTER_OPTIONS : offers
  CATEGORIES ||--o{ CATEGORY_FILTER_ATTRIBUTES : configures
  FILTER_ATTRIBUTES ||--o{ CATEGORY_FILTER_ATTRIBUTES : assigned_to
  SUBCATEGORIES ||--o{ SUBCATEGORY_FILTER_ATTRIBUTES : configures
  FILTER_ATTRIBUTES ||--o{ SUBCATEGORY_FILTER_ATTRIBUTES : assigned_to
  FILTER_ATTRIBUTES ||--o{ PRODUCT_ATTRIBUTE_VALUES : describes
  FILTER_OPTIONS o|--o{ PRODUCT_ATTRIBUTE_VALUES : selected_option
  PRODUCTS ||--o{ PRODUCT_ATTRIBUTE_VALUES : has_value
  PRODUCT_VARIANTS ||--o{ VARIANT_ATTRIBUTE_VALUES : has_value
  ATTRIBUTE_DEFINITIONS ||--o{ ATTRIBUTE_OPTIONS : defines
  ATTRIBUTE_DEFINITIONS ||--o{ CATEGORY_ATTRIBUTES : applies_to
  CATEGORIES ||--o{ CATEGORY_ATTRIBUTES : allows
  ATTRIBUTE_DEFINITIONS ||--o{ SUBCATEGORY_ATTRIBUTES : applies_to
  SUBCATEGORIES ||--o{ SUBCATEGORY_ATTRIBUTES : allows

  PROFILES ||--o{ CUSTOMER_ADDRESSES : saves
  PROFILES ||--o{ ORDERS : places
  ORDERS ||--|{ ORDER_ITEMS : contains_snapshot
  ORDERS ||--o{ ORDER_STATUS_EVENTS : tracks
  PROFILES ||--o{ WISHLIST_ITEMS : saves
  PROFILES ||--o{ RETURN_REQUESTS : requests
  PROFILES ||--o{ SERVICE_REQUESTS : submits
  ORDERS ||--o{ RETURN_REQUESTS : concerns
  ORDERS ||--o{ JEWELLERY_CERTIFICATES : certifies

  CONTENT_ENTRIES ||--o{ CONTENT_BLOCKS : contains
  CONTENT_ENTRIES ||--o{ CONTENT_VERSIONS : versions
  CONTENT_ENTRIES ||--o{ CONTENT_PRODUCTS : features
  PRODUCTS ||--o{ CONTENT_PRODUCTS : featured_in
  CONTENT_ENTRIES ||--o{ ARTICLE_AUTHORS : credited_to
  AUTHORS ||--o{ ARTICLE_AUTHORS : writes
  POLICIES ||--o{ POLICY_SECTIONS : contains
  POLICIES ||--o{ POLICY_VERSIONS : versions
```

`PRODUCT_SUBCATEGORIES`, `PRODUCT_PRICES`, `ATTRIBUTE_DEFINITIONS`, `ATTRIBUTE_OPTIONS`, `CATEGORY_ATTRIBUTES`, `SUBCATEGORY_ATTRIBUTES`, `VARIANT_ATTRIBUTE_VALUES`, and general content tables are target-model entities, not all current migration tables. The Mermaid diagram is logical; read the migration inventory below for what is actually declared.

## Catalog and collection model

| Table | Key fields and rules | Status |
| --- | --- | --- |
| `categories` | `id`, unique `slug`, `name`, `display_order`, `is_active` | Declared in filter and product migrations |
| `subcategories` | `id`, `category_id` → categories, `slug`, `name`, order/active; unique `(category_id, slug)` | Declared |
| `products` | `id`, unique `slug`, title/descriptions, `jewellery_type`, primary category/subcategory IDs, `price_minor`, currency, status/publish flags, `specifications` JSONB, `variant_options` JSONB, tags, inventory and SEO fields | Declared; product facts are not yet fully normalized |
| `product_categories` | `(product_id, category_id)` primary key; many-to-many membership | Declared |
| `product_subcategories` | `(product_id, subcategory_id)`; membership must agree with the product's category membership and subcategory parent | Recommended; absent from migrations |
| `collections` | Unique slug, title, description, active/visibility flags, display order | Declared; distinct from category routes and editorial lookbooks |
| `product_collections` | `(product_id, collection_id)` primary key plus membership-specific `display_order` | Declared |
| `product_media` | Product FK, public URL/storage path, kind, alt text, order/featured flag, optional variant-option selectors | Declared; model uses product media records rather than the proposed generic `media` table |
| `product_variants` | Product FK, unique `(product_id, combination_key)`, SKU, JSONB options, price/inventory and jewellery measurements | Declared; SKU has a case-insensitive unique index when nonempty |
| `product_prices` | Product FK, optional variant FK, currency, amount and compare-at amount; unique price per owner/currency | Recommended normalization; current migration has price fields on products and variants |
| `product_slug_redirects` | Unique old slug, target slug, optional product FK | Declared |
| `inventory_adjustments` | Product FK, optional variant FK, before/after/delta, reason, actor | Declared; audit log, not a location-based stock ledger |

Use one stable product ID across all categories and collections. Membership order belongs on the membership row. A product's primary category is a selected membership, not an independent category identity. The current product migration stores `primary_subcategory_id` without a composite constraint ensuring that it belongs to `primary_category_id`; add this integrity constraint when safely reconciling the live schema. The recommended `product_subcategories` join also makes cross-category validation explicit.

Treat a variant as a purchasable option combination with its own SKU. Keep attribute axes and their valid combinations tied to actual variant records; independent option arrays must not imply every possible combination is sellable. Preserve order item name, slug, image, variant summary and price as purchase-time snapshots.

## Product attributes and filters

### Product attribute registry in the app

`src/lib/product-attributes.ts` defines the product detail attribute keys and their data types, units, jewellery-type applicability, display order and whether the attribute supports variants:

- Shared: `metal_color`, `metal_purity`, `gross_weight (gm)`, `total_diamond_weight (ct)`, `center_stone_weight (ct)`, `diamond_color`, `diamond_clarity`, `diamond_count`, `diamond_shape`, `stone_setting`, and `reference`.
- Ring: `ring_size (US)`, `ring_width (mm)`, `ring_length (mm)`.
- Necklace: `necklace_length (inches)`, `necklace_width (mm)`.
- Bracelet: `bracelet_length (inches)`, `bracelet_width (mm)`.
- Earring: `earrings_length (mm)`, `earrings_width (mm)`.
- Additional jewellery types are watch, brooch, cufflinks, and shirt-studs. Their shared metal fields/reference apply; core diamond and dimension attributes are currently scoped to rings, necklaces, bracelets and earrings.

Product detail registry keys are snake_case. Filter registry keys in `src/lib/filter-config.ts` are separate camelCase identifiers and map to product spec keys where a mapping exists. Do not treat display title or a URL parameter as an attribute identity.

### Filter registry and current filter dimensions

`FILTER_ATTRIBUTES` currently defines these keys (camelCase):

`metalColor`, `metalPurity`, `diamondShape`, `diamondColor`, `fancyDiamondColor`, `diamondClarity`, `totalDiamondWeight`, `ringStyle`, `ringSize`, `price`, `colorIntensity`, `gemstoneType`, `gemstoneShape`, `gemstoneWeight`, `stoneSetting`, `solitaireStyle`, `centerStoneWeight`, `sideStones`, `prongStyle`, `eternityType`, `diamondArrangement`, `bandStyle`, `diamondCoverage`, `bandWidth`, `fashionRingStyle`, `designType`, `stoneCombination`, `stoneArrangement`, `stoneSizeCombination`, `cocktailRingStyle`, `centerStoneType`, `earringStyle`, `studEarringStyle`, `studShape`, `backingType`, `hoopStyle`, `hoopShape`, `hoopDiameter`, `dropEarringStyle`, `dropDesign`, `dropShape`, `earringLength`, `statementEarringStyle`, `designTheme`, `necklaceStyle`, `necklaceLength`, `tennisNecklaceStyle`, `diamondShapePattern`, `layerStyle`, `pendantStyle`, `pendantShape`, `pendantOrientation`, `pendantSetting`, `pendantDesign`, `chainStyle`, `chainThickness`, `pendantBailStyle`, `initialStyle`, `personalisationType`, `designStyle`, `flexibility`, `pearlType`, `pearlShape`, `pearlColor`, `mangalsutraStyle`, `chainDesign`, `braceletStyle`, `braceletLength`, `tennisBraceletStyle`, `cuffBraceletStyle`, `braceletShape`, `braceletDesign`, `charmBraceletStyle`, `charmType`, `charmArrangement`, and `charmDesign`.

The `price` key is `price_range`; `totalDiamondWeight`, `gemstoneWeight`, and `centerStoneWeight` are `weight_range`; the rest are `enum`. Category assignments are authored for rings, earrings, necklaces, and bracelets. Each subcategory inherits its parent list and can add subcategory-specific assignments. Options, labels, display order, range minima/maxima and assignment scope live in `CATEGORY_FILTER_ASSIGNMENTS` and `SUBCATEGORY_FILTER_ASSIGNMENTS` in `src/lib/filter-config.ts`; those assignments are not identical across routes. `for-him` currently follows fallback behavior.

`sharedCollectionAttributeGroups` in `src/lib/collection-catalogs.ts` is a separate listing/fallback configuration containing occasion, gender, metal, stone, metal type/color/purity, gemstone type/color/quality, diamond quality, and stone shape. Reconcile overlapping terms with the canonical filter registry before importing data. Values such as `metal` and `metalPurity`, or `stone`, `stoneShape`, and `diamondShape`, are related but not necessarily interchangeable.

### Recommended normalized attribute tables

| Table | Purpose and constraints |
| --- | --- |
| `attribute_definitions` | Stable unique `key`, label, `data_type` (`enum`, `integer`, `decimal`, `text`), unit, variant-axis flag, multivalue flag and active state |
| `attribute_options` | `attribute_id` FK, canonical value, label and order; unique `(attribute_id, value)` |
| `category_attributes` | `(category_id, attribute_id)` PK, order and required flag; defines applicable product attributes |
| `subcategory_attributes` | `(subcategory_id, attribute_id)` PK and order; adds/overrides category applicability where needed |
| `product_attribute_values` | Product and definition FKs plus exactly one typed value (`option_id`, text, integer or numeric) |
| `variant_attribute_values` | `(variant_id, attribute_id)` PK and option FK; values for variant axes |
| `category_filter_attributes` | Existing assignment table: category, filter attribute, order and visible flag |
| `subcategory_filter_attributes` | Existing assignment table: subcategory, filter attribute, order and visible flag |
| `filter_options` | Existing scoped option/range rows attached to filter attributes, category/subcategory scope, value slug, label and numeric bounds |

Current SQL calls the filter master table `filter_attributes`, not `attribute_definitions`; current `product_attribute_values` references `filter_attributes` and optional `filter_options`. That design can drive filter queries but does not represent all detail-page attributes or variant values cleanly. The normalized tables above are the recommended target. Migration should preserve values and avoid having two conflicting definition registries: either evolve `filter_attributes` into the canonical attribute definition source with explicit filter metadata, or add the canonical registry and a deliberate mapping. Do not silently create parallel registries.

Validation rules for the target model:

1. A product value has exactly one value representation matching its definition's data type. An enum option must belong to that same definition.
2. Enforce unique `(product_id, attribute_id)` for single-valued facts. Only definitions marked multivalued may have multiple rows.
3. A value is valid only when the product belongs to a category/subcategory where the definition applies. For a multi-category product, the allowed definitions are the union; a listing page renders the active route's configured filters.
4. Variant values use actual variant rows and must reference options belonging to the same definition. Keep sizing system explicit and store measurements in a canonical numeric unit, converting only at display boundaries.
5. Category filter settings inherit into subcategories. A subcategory may add a filter or explicitly hide an inherited filter. Alternatives inside one filter group are OR; selected groups combine with AND.
6. Filter counts count distinct product IDs. Price filters use the selected currency's actual product/variant price. Numeric ranges use configured bounds or values from matching products.

## Customer, cart and order model

The local customer-account migration declares `profiles`, `customer_addresses`, `orders`, `order_items`, `order_status_events`, `wishlist_items`, `jewellery_certificates`, `return_requests`, and `service_requests`. Profiles share the Supabase Auth UUID. Addresses and requests use `auth.users` references; orders are currently required to have an authenticated user. Guest orders are not represented in the current migration.

| Table | Relationship and notes |
| --- | --- |
| `profiles` | 1:1 with `auth.users`; personal/contact data and communication preferences |
| `customer_addresses` | Many per user; address fields and shipping/billing default flags |
| `orders` | Many per user; totals, payment status/method, shipping/tracking fields, and address snapshots |
| `order_items` | Many per order; required product slug/name/image and price/quantity snapshots. No product or variant FK today |
| `order_status_events` | Ordered timeline rows per order |
| `wishlist_items` | User plus product slug and product display/price snapshots; unique `(user_id, product_slug)`, no products FK today |
| `jewellery_certificates` | User/order and optional order item, product snapshot and document details |
| `return_requests` | User/order, return or exchange reason, status and admin note |
| `service_requests` | User, optional order, topic/message/status |
| `carts`, `cart_items` | Recommended persistence model; absent from migration. Current cart is localStorage. Cart items should reference variants and enforce positive quantity/unique cart-variant pair |
| `payments` | Not declared; do not infer payment processing from the existing payment status fields |

If wishlist/order references are later changed to product and variant IDs, retain the snapshots for display and historical accuracy. Add customer default address partial unique indexes and decide guest checkout requirements before changing order ownership. Current checkout explicitly does not create an order or collect payment.

## Editorial, policy and route model

`policies`, `policy_sections` and `policy_versions` are declared by the policy migration and form a dedicated versioned policy domain. General journal, lookbook and page data currently live in code; the following is a recommended future CMS shape, not deployed evidence:

- `content_entries`: typed page/article/lookbook/homepage entry, slug, title, status and publish time.
- `content_blocks`: ordered typed JSON content for an entry.
- `content_versions`: immutable version snapshots.
- `authors` and `article_authors`: author records and ordered many-to-many article attribution.
- `content_media` and `content_products`: ordered links from entries to media/products.
- `seo_metadata` and `url_redirects`: canonical route metadata and permanent redirects.

Keep `/rings`, `/rings/solitaire-rings`, `/products/eternal-solis-ring`, `/lookbook/bloom`, `/journal/[slug]`, and `/about-us` resolvable. Preserve legacy subcategory aliases and query behavior. Keep editorial lookbooks distinct from product merchandising collections, and maintain one canonical product identity even when products appear in several listing routes.

## Current migration inventory and gaps

| Source | Declared tables / capabilities |
| --- | --- |
| `20261225000000_create_dynamic_filter_system.sql` | Categories, subcategories, filter attributes, category/subcategory filter assignments, scoped filter options, product attribute values; RLS and effective-filter function. `product_attribute_values.product_id` has no product FK in this migration. |
| `20261225111500_create_customer_account_system.sql` | Profiles, addresses, orders and snapshots, status events, snapshot wishlists, certificates, returns, service requests; account RLS. |
| `20261225125500_create_policy_management_system.sql` | Policies, ordered sections, policy versions; publish-aware policies. |
| `20261228110000_create_product_management_system.sql` | Admin users, categories/subcategories, collections, products, product category/collection memberships, product media, variants, slug redirects, inventory adjustment audit; product and admin RLS. |
| Storefront source | Hardcoded catalog arrays, attribute registries, route taxonomy, filter assignments/options, editorial content, browser cart and wishlist |

Notable consistency work before a production migration: link product attribute values to products with a real FK; settle the canonical definition source for filters and product facts; normalize category/subcategory memberships and enforce parent consistency; decide whether price is product/variant-specific and currency-aware; preserve order/wishlist snapshots while optionally linking catalog IDs; and reconcile filter configuration in TypeScript with database seed/config rows. Local migration files are not proof these changes have reached the live project.

## Index and integrity baseline

- Index foreign keys and membership reverse lookups, such as `(category_id, product_id)`, `(collection_id, display_order)`, `(subcategory_id, product_id)`, and product filter-value lookups by `(attribute_id, option_id)` or numeric value.
- Keep unique category and collection slugs, category-scoped subcategory slugs, product slugs, variant SKUs (case-insensitive), and option values scoped to their definition.
- Check nonnegative prices/weights/quantities and positive order/cart quantities. Keep currency associated with each price and order total.
- Restrict public product visibility to active and published products; keep draft admin access behind the project’s admin RLS helper. Keep customer records scoped by authenticated user.
- Preserve order line/address snapshots independently from mutable catalog/profile data. Archive catalog rows referenced by commerce history instead of deleting the history source.

## Sources inspected

- `src/lib/subcategory-routes.ts`
- `src/lib/collection-catalogs.ts`
- `src/lib/product-attributes.ts`
- `src/lib/filter-config.ts`
- `src/app/[slug]/page.tsx`, `src/app/[slug]/[subcategory]/page.tsx`, `src/app/products/[slug]/page.tsx`, `src/app/lookbook/**`, and account/cart/checkout routes
- `supabase/migrations/*.sql` and `supabase/seed/filter_attributes_seed.sql`
- Existing database audit and admin/catalog design notes in `docs/`
