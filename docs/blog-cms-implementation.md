# Blog CMS implementation

## Status

The blog workspace is available at `/admin/blog` as an in-memory editor. It is a working structured-document editor and preview. It does not save to Supabase or publish to the storefront. Reloading or leaving the page discards its drafts.

The public journal and its three existing articles retain their original rendering and URLs. No production content or database records were changed.

## Audit

The existing journal uses `src/lib/journal-articles.ts`, `src/app/journal/page.tsx` and `src/app/journal/[slug]/page.tsx`. The detail page includes editorial sections, images, product shelves, FAQs, a contents rail and writer information. `StorefrontProductCard` and `JournalContents` are reused in the preview.

The media library reads project assets. Product selection uses the existing local product reader and canonical product paths. The deployed database schema was not verified in the preceding work because the Supabase connector failed to refresh its session. The checked-in migrations cover taxonomy, accounts and policies.

## Editor workflow

Create a draft or open an existing article as a session draft. Insert blocks at a selected position, edit their fields, duplicate or remove blocks, and move them with the up/down controls. Product blocks store IDs and resolve current catalog information for the preview. Missing references are omitted from the preview and reported during validation.

The editor supports headings, structured text spans and list items, images, galleries, image/text layouts, product recommendations, featured products, quotes, information boxes, tables, FAQs, video references, dividers and calls to action. Images are selected from existing project assets. Uploads are unavailable.

Draft changes autosave to page memory after a short delay. The explicit save action validates the draft. Desktop, tablet and mobile preview widths are available. Metadata, tags, related articles and search snippets can be edited locally.

## Document structure

`src/lib/admin/blog/model.ts` defines the document and ordered blocks. Block IDs remain stable when reordered and determine contents anchors. Rich text is represented as text spans with formatting and optional links. Product blocks keep product IDs and display settings.

`src/lib/admin/blog/legacy.ts` converts the existing article data to editable documents in memory. Existing unmatched product picks become links to their original destinations. The conversion is for preview and has not migrated the source or database. The original journal layout and source remain authoritative.

## Database and publishing

A future integration needs a reconciled schema for posts, blocks, product references, categories, authors, tags, revisions, related posts and redirects. Preserve existing URLs and review the deployed records before creating migrations. No migrations or policies were created or applied.

Live publishing, durable autosave, revisions, scheduling, uploads, public database rendering, sitemap updates and cache revalidation remain unimplemented. Staff access and publishing require independent review before connecting private data. No new environment variables or deployment steps are required for the local preview. No scheduled publishing service is configured.

## Verification

Run `node --test scripts/test-blog-model.cjs` for conversion, anchor and validation tests. Run `npx tsc --noEmit --incremental false`, targeted ESLint on the blog files and `npm run build` for compilation checks.

The production build passed. The admin blog route, journal listing and all three existing article URLs returned HTTP 200 in a local production-server smoke check. Browser interaction and database-backed publishing were not verified. Full-project lint has pre-existing errors in bundled Archify files and the home interactions component.
