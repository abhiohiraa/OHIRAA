# Admin implementation status

## Current scope

The admin workspace remains a local preview. No database migrations, production writes, deployments or live publishing were performed.

| Area | Current state |
| --- | --- |
| Dashboard and catalog | Existing shell, product, taxonomy, attribute and collection previews. Business persistence remains disconnected. |
| Inventory | Read-only catalog references, filters and summary calculations. Stock balances, movements and reservations are unavailable. |
| Content | Page-local editing previews for existing homepage slides, lookbook stories, journal introductions and metadata. Policy text is preserved. Blog draft previews are available. |
| SEO and URLs | Existing metadata inventory and editable previews, plus proposed redirect validation. No live redirects or metadata changes. |
| Media | Browse existing project assets, switch views, copy URLs and preview alt text. Uploads and persistent metadata are unavailable. |
| Navigation and settings | Local link ordering and store-detail previews. Store configuration is unchanged. |
| Discounts | Draft validation and illustrative catalog-price calculations. Checkout does not apply these drafts. |
| Orders and customers | Typed read views and detail routes exist. The business reader is disconnected and returns no records. No order, payment or customer mutations are available. |
| Analytics and reports | Date controls and disconnected reporting views. No sales or customer figures are fabricated. |
| Staff and activity | Unavailable. Independent review is required before any staff or sensitive business integration. |

## Verification

TypeScript, production build, targeted lint and local route rendering were checked. Studio model tests cover catalog metadata, discount drafts and business record filtering. Inventory and collection model tests are maintained separately.

Full-project lint reports existing errors in the bundled Archify files and `src/components/home-interactions.tsx`. The latter now imports the shared hero slide definitions. Browser interaction and live database behavior remain unverified.

## Remaining work

A verified deployed schema and approved business rules are needed for persistent catalog, stock, order, payment and publishing workflows. The earlier Supabase schema lookup failed during connector token refresh. No database schema was assumed or changed here. Staff access and production readiness have not been verified.

Before launch, reconcile existing tables and records, confirm business workflows and arrange independent review of sensitive integrations. Do not treat a preview save as a published change.
