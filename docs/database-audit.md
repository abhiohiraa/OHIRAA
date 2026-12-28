# Database audit

## Live verification status

The current session's available tools contain no Supabase MCP tools. The previously configured project reference was qlqdqbgvusksbsedldpt, but the live project identity could not be independently confirmed. A successful earlier CLI login establishes that the login flow completed, not that this session can query the project.

| Item | Live finding |
| --- | --- |
| Project identity | Unconfirmed |
| Public tables and columns | Unverified |
| Primary keys, foreign keys and constraints | Unverified |
| RLS status and policies | Unverified |
| Applied migration history | Unverified |

No live database queries were executed. The database must not be assumed empty. No data, migrations or database objects were changed.

## Comparison and outstanding work

| Area | Live database | Repository migrations | Proposed schema and required decision |
| --- | --- | --- | --- |
| Taxonomy | Unverified | categories and subcategories | Retain hierarchy and add product memberships if absent. |
| Catalog | Unverified | No products, variants, media, prices or collections declared in the three files | Confirm existing live equivalents before adding catalog tables and relationships. |
| Attributes and filters | Unverified | filter_attributes, category_filter_attributes, subcategory_filter_attributes, filter_options and product_attribute_values | Reconcile typed definitions and options with the proposal. Confirm product foreign keys and category applicability. |
| Accounts and orders | Unverified | profiles, customer_addresses, orders, order_items, order_status_events, wishlist_items, jewellery_certificates, return_requests and service_requests | Preserve existing data and snapshots. Compare slug-based wishlist and order fields with proposed references. |
| Cart and inventory | Unverified | No cart or inventory tables declared in these files | Confirm live equivalents before proposing additions. |
| CMS and SEO | Unverified | policies, policy_sections and policy_versions | Retain policy history. Confirm whether general CMS, SEO and redirects already exist. |
| Access configuration | Unverified | Migration files contain access-related definitions | Live status and any gaps remain unverified. |

Required next step is a session with the connected Supabase read tools available. Confirm project identity, inspect live metadata and migration history, then compare actual definitions against the local files. Treat every proposed addition as conditional until that comparison is complete. Implementation remains pending approval.

## Scope and verification

Repository inspection only. The previous Codex session reported a successful Supabase MCP login and an enabled server. This session exposes no Supabase MCP read tools, so connectivity to the database, deployed tables, migration history and row counts remain unverified. Local migration files are not proof of deployment. No database changes were made.

The Next.js app uses App Router, React 19 and the Supabase SSR and JS packages. The browser and server clients read the public URL and publishable key (with an anon-key fallback). Both return null when configuration is absent. The server client uses Next cookies; the proxy refreshes sessions. No environment values are included here. The presence and validity of local credentials were not established.

## Storefront inventory

| Area | Current source and behavior |
| --- | --- |
| Catalog | src/lib/collection-catalogs.ts contains ring, necklace, bracelet, earring and for-him arrays. Names, prices, optional compare-at prices, images, studio flags, category assignments, specifications and variant choices are hardcoded. Combined arrays can repeat products across groups. |
| Taxonomy | src/lib/subcategory-routes.ts defines rings, necklaces, bracelets, earrings and for-him and their subcategories. Examples include solitaire-rings, tennis-necklaces, cuff-bracelet-bangles, stud-earrings and cufflinks. For-him overlaps jewellery types. Additional category assignments exist on products. |
| Collections | Catalog terminology uses collection for category routes. Editorial lookbooks Bloom, Amore and Grace are separate from these routes. Model merchandising collections separately from taxonomy. |
| Product pages | /products/[slug] resolves the catalog and renders EternalSolisProduct with the selected slug. /products/eternal-solis-ring has an explicit route and legacy query handling. Static params and sitemap derive from local arrays. |
| Attributes | src/lib/product-attributes.ts defines common and type-specific fields, units, applicability and variant support. Examples include metal purity/color, diamond clarity/weight/count, ring size/width, necklace length/width and bracelet/earring dimensions. Variant options include metal colors, purities, clarities, ring sizes and lengths. |
| Listings | /[slug] and /[slug]/[subcategory] select listing components. src/lib/filter-config.ts defines category and subcategory assignments, options, range matching and URL parsing. Four core categories use inherited dynamic filters; for-him uses fallback behavior. collection-listing.tsx supports search, featured and price sorting. |
| URLs | Category /rings, subcategory /rings/solitaire-rings, product /products/eternal-solis-ring. Primary product hierarchy drives breadcrumbs and JSON-LD. Legacy subcategory aliases and category query parameters redirect to canonical paths. Preserve query parameters for filters and sort. |
| Home | src/app/page.tsx composes hero carousel, trust strip, categories, featured, founder, benefits, collection sections, best sellers, appointment, FAQ and journal. Copy and imagery live in components and public assets. |
| Editorial | /lookbook and its three collection pages use local lookbook copy and components. /journal, /journal/[slug] and writer archive use local article and writer data. /about-us uses dedicated sections. /policies renders src/lib/policies.ts including grouped sections and summaries. /contact includes appointment UI. |
| Cart and checkout | cart-context.tsx stores items in browser localStorage, including a legacy conversion path. /cart and /checkout display local totals. Checkout review explicitly does not submit an order or collect payment. |
| Wishlist | saved-items-page.tsx and collection-wishlist-button.tsx use localStorage and browser events. /wishlist and /account/wishlist expose saved items. Database wishlist records are not evidence of current synchronization. |
| Account | Login, registration, password reset and callback use Supabase Auth. Account routes include profile, addresses, orders, certificates, care, returns and support. src/lib/account/server.ts reads profiles, orders with items/events, addresses, certificates and returns. Empty responses can also reflect read errors. |
| Admin | No admin route was found under src/app. Existing migration files include administrative data concepts, but no admin UI was identified. |

## Repository database artifacts

| File | Declared tables |
| --- | --- |
| supabase/migrations/20261225000000_create_dynamic_filter_system.sql | categories, subcategories, filter_attributes, category_filter_attributes, subcategory_filter_attributes, filter_options, product_attribute_values |
| supabase/migrations/20261225111500_create_customer_account_system.sql | profiles, customer_addresses, orders, order_items, order_status_events, wishlist_items, jewellery_certificates, return_requests, service_requests |
| supabase/migrations/20261225125500_create_policy_management_system.sql | policies, policy_sections, policy_versions |

supabase/seed/filter_attributes_seed.sql contains filter seed material. The filter migration leaves product_attribute_values.product_id without a products foreign key pending a product table. The account migration stores product snapshots and slug-based wishlist entries. The policy migration provides policy versions. No product, variant, inventory or general CMS table creation was found in these local migrations.

## Decisions and gaps

Use one product identity across category and collection memberships. Reconcile repeated slugs and inconsistent variant strings before importing. Preserve product and editorial paths and existing account interfaces during migration. Confirm the live schema and migration history before writing any migration. The live inventory and database connection remain unverified.
