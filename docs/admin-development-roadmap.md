# Admin development roadmap

## Status and order

1. **Workspace and catalog** — Existing shell and local previews for products, categories, attributes and collections. Persisted publishing remains pending.
2. **Inventory** — Read-only workspace and tested balance calculations. Connect approved sellable SKUs, locations, balances, movements and reservation rules before enabling changes.
3. **Media** — Local asset browser. Persistent asset metadata and storage integration remain pending.
4. **Orders and customers** — Typed read views and detail pages. Connect approved records and define fulfillment and payment workflows.
5. **Discounts** — Local draft validation and illustrative calculations. Checkout integration remains pending.
6. **Content, SEO and navigation** — Local previews and existing metadata references. Publishing, revisions and redirects remain pending.
7. **Settings and reporting** — Store-detail preview and disconnected reporting views. Real metrics depend on recorded orders and refunds.
8. **Production acceptance** — Independently review staff access and sensitive integrations, verify persistence and storefront behavior, then complete deployment acceptance.

## Dependencies

The deployed schema could not be verified through the Supabase connector during the prior phase. Local migrations are not evidence of deployment. Review existing data and relationships before proposing any migration. No migrations have been run for these previews.

Stock must come from actual sellable records. Product option lists do not establish SKU combinations or quantities. Sales, refunds and customer metrics require recorded business events. Content and discount previews do not change live storefront behavior.

See [implementation status](./admin-implementation-status.md) for the current scope.
