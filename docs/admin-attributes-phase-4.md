# Attributes and filters — Phase 4

## Current scope

The admin pages provide a local configuration preview. Editing, duplication, assignment changes, filter ordering and validation operate in browser memory and are discarded on navigation or reload. Nothing is written to Supabase or published to the storefront. The existing storefront continues to use its TypeScript configuration.

## Sources and audit

The preview derives attributes from `src/lib/product-attributes.ts`, category routes from `src/lib/subcategory-routes.ts`, filter definitions from `src/lib/filter-config.ts` and product usage from `src/lib/collection-catalogs.ts`. It preserves existing labels and values. Status means presence in the local registry. Update timestamps are unavailable. Category inheritance is resolved per scope, with direct assignments taking precedence.

The connected public schema returned no tables during this work. A local SQL file, `supabase/migrations/20261225000000_create_dynamic_filter_system.sql`, already proposes taxonomy and filter structures. Its presence does not establish that it has been applied. No migrations were run and no database records were modified. The original attribute workbook was not available in the inspected project sources.

Run `node scripts/audit-attribute-data.cjs` for a read-only report of local product slugs, registry definitions and filter mapping checks. It does not validate an external workbook or database. Reconcile the original workbook and the actual database before importing anything.

## Proposed data integration

Review the existing migration and the supplied schema before choosing tables. The logical relationships needed are attributes and their values, category and subcategory assignments with per-scope settings, and product attribute values with support for multiple selections. Filter configuration needs labels, presentation, order and visibility at the appropriate scope. Reuse existing tables where possible and preserve product values and category relationships.

Prepare a dry-run import that reports duplicate keys, conflicting labels, invalid values and unmatched products. Review the report before any write. Keep the original source data and use a transactional, non-overwriting import after the schema and publishing workflow have been agreed. No import is implemented here.

## Integration boundaries

The product editor retains its existing local attribute handling and warns about incompatible values on category changes. The current product detail accordion and collection filters continue to use the existing registry and configuration. Preview edits do not alter either. Database persistence, publishing, cache invalidation and a verified staff authorization and database policy configuration remain outstanding.
