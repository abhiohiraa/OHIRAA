# Blog CMS implementation

## Architecture

`/admin/blog` is the OHIRAA admin workspace for durable CMS posts. The page keeps the existing admin shell and token system. The editor supports a rich text article body, the existing structured content blocks and image library, SEO fields, metadata, preview, save as draft, publish, unpublish by saving back to draft, duplication, and deletion.

Admin mutations use `/api/admin/blog` and `requireAdminApi({ permission: "blog" })`. Product search is server paginated through `/api/admin/blog/products`; it reads the product catalogue rather than shipping the catalogue to the browser. It supports name and base/variant SKU search, category, subcategory, collection and availability filters. Uploaded blog images reuse `/api/admin/media` and the existing `product-media` Supabase Storage bucket.

Posts are stored in `public.blog_posts`. The editor document is JSONB to retain the established block format and rich text HTML. Product blocks retain live catalog UUID references. `public.blog_post_products` provides relational references and editor display settings. The storefront filters public reads to `status = 'published'`, resolves product prices, images and slugs from `public.products`, and drops inactive or unpublished products. Old published slugs are recorded in `public.blog_slug_redirects`.

The existing three static posts remain available at their current URLs and are not copied into the database. The admin can create a new draft from a static article; this creates a new CMS post. Their legacy display remains the fallback when there is no published CMS post for the slug.

## Setup

Apply `supabase/migrations/20270102000000_create_blog_cms.sql` to the existing Supabase project after the product management migration. This is additive and does not reset existing data. Supabase URL and publishable key configuration already follows the project conventions. Admin write access uses the existing `is_admin()` RLS helper; public reads only expose published posts and their published product references.

## Known scope limits

The rich text editor supports paragraphs, headings, emphasis, lists, alignment, quotes, links, image URLs and HTTPS video URLs. Product blocks are inserted at the chosen structured-block insertion position, rather than as a custom editor node at the active text caret. Shop the Look has an independent product list and display settings. Scheduled publishing, an author registry, category management, social image settings, per-block CTA customization and drag-and-drop image upload are not implemented. Uploads use the existing 15 MB media endpoint.

The migration has not been applied to the connected Supabase database in this workspace. Run it before using persistent admin or storefront CMS functionality.

## Verification

`npx tsc --noEmit --incremental false` and `npm run build` passed after the CMS changes. Database-backed save/publish behavior requires applying the migration and an authorized Supabase staff session, so it was not exercised against the connected database.
