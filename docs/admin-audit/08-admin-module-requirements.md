# Admin module requirements

All modules are **Not implemented** as admin screens. The following pages and operations are proposals. Proposed tables are not existing declarations.

| Module / purpose | Pages and operations | Data and dependencies | Priority |
| --- | --- | --- | --- |
| Dashboard / overview | /admin, summaries and recent activity | Orders and catalog; real order data required | 2 |
| Products / catalog | /admin/products, new, detail, save and archive | Proposed products, variants, media; src/lib/collection-catalogs.ts | 3 |
| Categories / hierarchy | /admin/categories, edit and reorder | categories, subcategories declarations; proposed memberships | 4 |
| Collections / merchandising | /admin/collections, edit and order membership | Proposed collections and product_collections | 4 |
| Attributes / filtering | /admin/attributes, definitions, options and assignments | filter_attributes, filter_options, category_filter_attributes, subcategory_filter_attributes, product_attribute_values | 4 |
| Inventory / stock | /admin/inventory, balances and adjustments | Proposed inventory balances and movements; variant identity | 5 |
| Orders / fulfillment | /admin/orders, detail, status and tracking | orders, order_items, order_status_events; checkout integration | 6 |
| Customers / support | /admin/customers, detail, addresses and requests | profiles, customer_addresses, return_requests, service_requests | 6 |
| Discounts / promotions | /admin/discounts, create and schedule | Proposed discounts and redemptions; pricing and checkout | 6 |
| Content / publishing | /admin/content, home, journal, lookbook and policies | policies, policy_sections, policy_versions; proposed pages and articles | 7 |
| Media / assets | /admin/media, upload and describe | Proposed media records and storage integration | 7 |
| Navigation / menus | /admin/navigation, edit and reorder | Proposed menus and menu_items; src/components/chrome.tsx | 7 |
| SEO / URLs | /admin/seo, metadata and redirects | Proposed metadata and redirects; src/lib/subcategory-routes.ts | 8 |
| Settings / store | /admin/settings, currency and contact | Proposed settings; checkout and currency formatting | 8 |
| Analytics / performance | /admin/analytics, aggregate reports | Orders and inventory; metric definitions | 9 |
| Staff / personnel | /admin/staff, staff directory | Proposed staff records; independent access review | 9 |
| Activity / history | /admin/activity, event listing | Proposed activity records; event definitions | 9 |

Each page requires server-side reads and validated mutations for its listed operations. Product, order, content, inventory and support responsibilities need distinct business ownership. Detailed staff permissions and access design require independent security review.

