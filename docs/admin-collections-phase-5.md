# Collection management — Phase 5

## Scope and data

The collection workspace is a session-only preview. Changes are held in React state while navigating within the collection workspace. Reloading or leaving the workspace resets them. No database writes, uploads or live publishing take place.

The five starting entries reference the existing storefront category routes in `src/lib/collection-catalogs.ts` and `src/lib/subcategory-routes.ts`. These are category routes, not independently managed marketing collections. Their names, metadata and catalog memberships are taken from the existing source. Category poster assets supply the preview thumbnails. Active and visible describe the existing route in the preview and do not represent database publishing records. No creation or update dates are inferred.

## Rules and ordering

The rule builder evaluates the current local product records from the existing product reader. Supported fields include category, subcategory, title, price, jewellery type and registered product specifications. Operators depend on the field type. All and any modes combine conditions with AND and OR respectively. Missing values match only the empty operator. Matching is recalculated from the current product list when the preview renders.

Manual collections reference product IDs and preserve their order. Removing a collection only removes its preview entry. Price and name ordering are available for both types. Created-date ordering is unavailable because the local records do not provide creation dates.

## Storefront and media

Existing storefront routes, filters, SEO and product links remain unchanged. The editor links to an existing route when one exists. New preview collections have no public route. Image selection references existing catalog assets; uploading, storage and per-image focal points are unavailable. Homepage and navigation content are unchanged.

## Database integration plan

The existing local migration `supabase/migrations/20261225000000_create_dynamic_filter_system.sql` concerns taxonomy and filters. The live schema lookup failed with an OAuth token refresh error, so the deployed schema could not be verified. Review the actual deployed schema and reconcile it with the supplied database design before creating collection tables. No migrations were created or executed for this phase.

The proposed logical records are collections, ordered collection-product references and typed collection conditions. Collections need unique slugs, status, visibility, media references, SEO fields, sort and match modes. Product references need a unique collection/product pair and an order. Removing a collection should remove its references while preserving products. Conditions need a field, operator, value and order. Coordinate publication, staff authorization, database policies, media storage and transactional updates before enabling persistent operations.

For a future import, export existing route metadata and distinct product memberships, compare slugs and product IDs against the deployed records, and review conflicts before writing. Preserve existing storefront URLs. The session preview is not an import and has not migrated any records.

## Checks

Run `node --test scripts/test-collection-model.cjs` for rule combination, selection, slug validation and source membership tests. The production build and TypeScript checks compile the routes. Browser interaction and live database integration remain unverified.
