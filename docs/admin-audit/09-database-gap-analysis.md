# Database gap analysis

## Evidence
Local migrations declare taxonomy, filters, accounts, order snapshots, aftercare and policies. See 02-database-audit.md for the exact declarations. Their live deployment is **Unable to verify**. The previous jewellery project's schema was not supplied. docs/database-schema.md is a proposed design, not deployed evidence.

## Reuse and gaps
| Area | Existing evidence | Proposed decision |
| --- | --- | --- |
| Catalog | Local arrays in src/lib/collection-catalogs.ts | Introduce products, unique slugs, descriptions, lifecycle and category memberships. Deduplicate shared products before import. |
| Variants | Independent option lists in src/lib/product-attributes.ts | Model actual combinations with unique SKU and prices. Confirm option availability and units. |
| Media | public/assets paths | Introduce media and product associations if uploads are needed. Preserve existing URLs. |
| Taxonomy | categories and subcategories declarations | Reuse after live reconciliation. Add product membership and a separate merchandising collection model. |
| Filters | filter_attributes, filter_options and assignment declarations | Reconcile local registry keys and product_attribute_values with product identity. Review scoped options and units. |
| Inventory | No local table declaration | Add variant balances and adjustment history. Decide stock reservation and location rules. |
| Orders | orders, order_items, order_status_events | Retain snapshots. Decide guest checkout support because user_id is required in the local declaration. |
| Payments | Status fields in orders | Define payment and refund records after provider selection. |
| Customers | profiles, customer_addresses, wishlist_items, return_requests, service_requests, jewellery_certificates | Reconcile existing account views and local wishlist behavior. |
| Content | policies, policy_sections, policy_versions | Reuse policy version concepts. Propose pages, articles, navigation, media and publishing records. |
| Promotions | Cart copy only | Define discount rules and redemption tracking with checkout. |

## Compatibility and sequencing
Product slugs may occur in multiple category arrays. Preserve canonical paths and existing references. Reconcile currency conventions in src/lib/currency.ts with order defaults. Validate numeric units and existing option labels before migration. Do not copy a previous schema without comparison.

No migrations were run. Live schema, row counts and previous-project schema are needed before final database decisions. Security assessment remains outstanding.

