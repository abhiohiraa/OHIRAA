# Admin implementation roadmap

All phases are proposals. No implementation has started. Obtain approval before development.

1. **Architecture and access design** — Confirm live schema and deployment context, obtain independent security review, agree on staff responsibilities and data ownership. Define admin shell and integration boundaries.
2. **Layout and dashboard** — Build separate admin navigation and responsive layouts. Use real aggregate data when available and show empty states.
3. **Products** — Establish canonical products, variants, media and prices. Reconcile local catalog and preserve slugs. Build editing and publishing workflows.
4. **Taxonomy and collections** — Add membership management, category hierarchy and filter configuration. Validate existing URL behavior.
5. **Inventory** — Define locations, stock adjustments and reservation lifecycle. Link balances to actual variants.
6. **Orders and customers** — Integrate checkout, selected payment provider, fulfillment, customer views, returns and discounts. Preserve order snapshots and historical totals.
7. **Content and media** — Add editorial drafts and publishing for home, lookbook, journal, policies, navigation and media. Preserve bespoke layouts.
8. **SEO and settings** — Manage metadata, redirects and store settings. Check canonical paths and sitemap output.
9. **Analytics and staff** — Add agreed business metrics and staff administration after independent review of access design. Operational activity history depends on event definitions.
10. **Testing and deployment** — Validate catalog migration, checkout and fulfillment in a staging environment. Test responsive layouts, keyboard interaction, recovery and deployment procedures. Obtain release approval.

## Current status
The storefront has extensive local presentation and catalog data, customer account views and browser-local cart and wishlist interactions. Admin screens, persisted product management, inventory and checkout order creation are not established.

## Major risks and missing information
Live Supabase schema and deployment state remain unverified. The previous project schema, payment provider, shipping rules, SKU and inventory conventions, and editorial ownership are outstanding. Local migrations may differ from the live database. Independent security review is outstanding.

## Recommended first phase
Confirm the live database inventory and business requirements, then obtain independent access-design review. Agree on catalog identity and migration boundaries before building the admin shell. Stop here pending user approval.

