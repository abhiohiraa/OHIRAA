# Product management and storefront integration

## Current implementation

The admin product routes read the local collection catalog through `productReader`. The editor holds changes in React state and validates a draft. Local catalog entries do not establish persisted IDs, stock, publication status or purchasable SKU combinations. The existing product detail and collection pages consume the local catalog. The cart stores selections in browser state and checkout has no confirmed order persistence.

The repository includes database audit documents and migrations for other domains. A deployed product schema and its relationships have not been verified. No database changes are made by this work.

## Gaps and implementation sequence

| Area | Current state | Next work |
| --- | --- | --- |
| Product editing | Local preview with category-specific attributes | Add a reusable variant planner and bulk draft editing |
| Product persistence | No verified product repository | Confirm the existing schema and integrate a transactional repository |
| Media | Existing asset references | Connect uploads to the approved storage workflow |
| Storefront | Local catalog and option lists | Read published product records and actual variant combinations from the repository |
| Cart and checkout | Browser cart and checkout preview | Integrate authoritative order pricing and inventory handling before accepting orders |
| Publishing and SEO | Existing local URLs and metadata | Connect publication, revalidation, canonical URLs and redirects to persisted records |

Until the repository is connected, editor changes remain in the current page. Existing storefront routes continue to use their current data. A complete publishing workflow cannot be verified without the deployed schema and a configured integration.

## Implemented draft tools

- The editor can duplicate a local product into a new draft, show a draft preview and generate combinations from applicable registry attributes.
- The planner previews additions and disabled combinations, preserves existing row metadata, supports a default variant and rejects duplicate combinations or SKUs. New rows are limited to 500 combinations per plan.
- The variant table supports selection, search, option filters, grouping, individual edits, bulk price and inventory changes, SKU generation, image assignment and enable or disable actions.
- CSV export and validated import operate on the current draft. Existing combinations are matched by ID and cannot be changed through import.
- Money is represented as decimal strings and calculated in integer minor units. Weight inputs retain decimal strings with up to six fractional places.

All edits are temporary. The editor cannot establish actual order references, global SKU uniqueness, inventory availability or successful publication from local catalog data. Deleting a persisted variant is not supported by the draft tools.

## Proposed data relationships

These are conceptual requirements for mapping to the existing database. They are not migration definitions or instructions to create duplicate tables.

| Entity | Relationships and information |
| --- | --- |
| Product | Stable ID, unique slug, title, descriptions, status, currency, SEO fields, timestamps and revision |
| Category and subcategory | Existing taxonomy, with product membership and a primary assignment |
| Collection membership | Links products to collections with optional ordering |
| Attribute definition and value | Links category applicability to typed product specifications |
| Product option and option value | Options belong to products and values belong to options |
| Variant | Belongs to a product, with stable ID, SKU, barcode, option combination, price, compare-at price, availability and jewellery specifications |
| Variant option assignment | Links each variant to one value for each applicable option |
| Inventory | Links quantities and tracking state to variants |
| Media | Product media has ordering and alt text, with optional variant associations |
| Order line | References the purchased variant and retains the purchase-time details |

The integration needs the deployed schema, its existing constraints and an approved mapping before implementation. Product updates should preserve referenced variant IDs and detect concurrent revisions. No migrations or database writes were performed.

## Storefront and publishing follow-up

Connect the existing catalog readers to the verified product repository, then use the same published records for category, collection, search, homepage and related-product queries. Select actual variant records on the detail page and carry their IDs and SKUs through the cart. Connect publication to cache revalidation, stable canonical URLs, redirects and sitemap generation. Checkout, stock reservations and order handling remain outstanding.
