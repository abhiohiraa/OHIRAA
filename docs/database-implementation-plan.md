# Database implementation plan

## Status

Proposal only. Await approval before implementing. No migrations, seeds, data writes, storefront changes or payment integrations are included in this audit.

## Phase 1 — Confirm the baseline

Use the connected Supabase MCP in a session exposing its read tools to inspect the live table list, column definitions and migration history. Compare with the three repository migrations. Record differences without copying credentials or customer records. Resolve discrepancies before drafting changes.

## Phase 2 — Prepare catalog mapping

Inventory the local catalog arrays, deduplicate by reviewed product identity and map all category memberships. Preserve canonical slugs and primary hierarchy. Map local image paths and variant choices, flag ambiguous combinations and confirm real SKUs, prices, currencies and stock. Do not invent stock or assume every combination is available.

## Phase 3 — Review schema changes

Reconcile the proposed definitions with existing tables, especially filter_attributes and product_attribute_values. Prefer compatible extensions where practical. Specify foreign keys, typed values, uniqueness, applicability and indexes. Review data ownership and access requirements separately before deployment. Produce migration drafts for approval without executing them.

## Phase 4 — Catalog integration after approval

After approved migrations and a reviewed import, introduce a server-side catalog adapter matching the existing component data shapes. Move product details, category listings, filters, search, sorting, sitemap and breadcrumbs incrementally. Compare representative routes and query results against the current storefront at desktop, tablet and mobile sizes. Keep fallback and rollback options during transition.

## Phase 5 — Account and shopping

Reconcile existing profile, order, wishlist and certificate structures with live data. Plan explicit localStorage-to-account cart and wishlist merging, including duplicate handling. Preserve guest browsing. Order creation, stock reservation and payment processing require separate approval and are outside this phase.

## Phase 6 — Editorial

Migrate journal, lookbook, homepage and About Us content using the existing visual components. Retain policy version history and publication states. Verify canonical URLs, redirects, metadata, image descriptions and sitemap output.

## Acceptance checks

- A product appears in multiple categories and collections without duplicate identities.
- Ring size and necklace length appear only where applicable. Shared metal purity and diamond clarity use common definitions.
- Category and subcategory filters inherit and override as specified. Filter and sort URLs round-trip.
- Product, category, editorial and legacy URLs retain their expected destinations and breadcrumbs.
- Account views retain their existing behavior. Existing records are preserved.
- Live schema, migration history and the proposed changes have been reviewed before any deployment.
