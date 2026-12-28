# Admin workspace foundation

The workspace at /admin is a disconnected UI preview. It contains no business records, mutations or staff sessions. /admin/login is an unconnected form preview with disabled inputs. Do not deploy this as a functioning staff console. Authentication, authorization and associated reviews remain outstanding.

## Structure

- src/app/admin contains the route layout, dashboard, login and module routes.
- src/lib/admin/navigation.ts defines sidebar destinations.
- src/lib/admin/services/dashboard.ts provides the typed disconnected dashboard read model.
- src/components/admin contains the shell, dashboard, module placeholders, UI primitives and dialogs.
- src/app/admin/admin.css owns admin styling.

## Future data requirements

These are requirements for discussion. No final schema is selected.

| Module | Data needed |
| --- | --- |
| Dashboard | Sales totals, order counts, product counts, customer counts, low-stock balances and activity summaries |
| Products | Product identity, description, media, actual variant combinations, SKU, pricing, attributes, SEO and publishing status |
| Categories and subcategories | Hierarchy, ordering, product membership and filter assignments |
| Collections | Editorial content, product membership and ordering |
| Inventory | Variant stock balances, adjustments, locations and history |
| Orders | Order and line snapshots, payment status, fulfillment, tracking and returns |
| Customers | Profiles, addresses, support and return requests |
| Discounts | Promotion definitions, eligibility, dates and redemption records |
| Website content | Draft and published homepage, about, lookbook, blog and policy content |
| Navigation | Menu groups, links, ordering and footer content |
| Media | Asset metadata, storage references and usage |
| SEO | Page metadata, canonical URLs and redirects |
| Analytics | Agreed metric definitions and reliable order and inventory data |
| Staff | Independently reviewed staff identity and role requirements |
| Activity | Operational event definitions and retention requirements |
| Settings | Store contact, currency and fulfillment settings |

Reconcile these requirements with the live database and the previous project's schema before selecting migrations. No migrations or database writes are part of this phase.

## Local preview

Run npm run dev and open http://localhost:3000/admin. The login preview is at /admin/login. All module destinations display disconnected states.

## Remaining work

Authentication and staff access require a separately reviewed implementation. Live data integration, business editors and operational workflows remain pending. Connect the dashboard only after trustworthy data sources have been established.
