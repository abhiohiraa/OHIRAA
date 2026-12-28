# Database relationships

## Catalog

- Products and categories have a many-to-many relationship through product_categories.
- Categories have many subcategories. Product subcategory memberships must reference both the parent category membership and the matching subcategory.
- Products and collections have a many-to-many relationship through product_collections. Collection order is specific to the membership.
- Each product has many variants. Each variant has one SKU and a set of attribute options. Product prices and media may target a specific variant of the same product.
- Products and media have a many-to-many relationship through product_media. Media order is specific to the association.
- Attribute definitions have many options. Product and variant values reference the definition and, for enumerations, an option belonging to that definition.
- Category and subcategory attribute assignments govern applicability. Filter assignments govern navigation visibility and order. A filter can be visible without being a variant axis.
- Each variant has inventory balances by location. Movements and reservations refer to a variant and location pair.

## Shopping

- A profile corresponds to one Supabase Auth user. A profile has many addresses, carts, wishlists and orders.
- A cart has many cart items, each referring to a variant. A wishlist has many product memberships.
- An order has many order items and status events. An order item retains its purchase-time description and price even if the product changes.
- An order may have multiple payment records in a future implementation. Certificates refer to the purchased order item. Returns refer to the order.
- The existing account migration also includes service requests. Decide whether guest orders are needed before changing the current required user association.

## Editorial and routing

- Content entries have ordered blocks and versions. Authors, media and products are linked by association tables.
- Policy sections and versions belong to a policy. Existing policy URLs remain under /policies.
- SEO metadata is keyed by the canonical route path. Redirects map old paths to canonical paths.
- A product breadcrumb uses its designated primary category and optional primary subcategory. For a category listing, derive the breadcrumb from the route. Produce the same visible and structured breadcrumb hierarchy.

## Route examples

| Path | Resolution |
| --- | --- |
| /rings | Category slug |
| /rings/solitaire-rings | Category and child slug |
| /products/eternal-solis-ring | Global product slug |
| /lookbook/bloom | Lookbook content slug |
| /journal/[slug] | Article content slug |
| /about-us | Page content |

For-him may contain rings and bracelets also listed elsewhere. A single product ID remains stable across all these paths. Preserve existing aliases and query behavior while moving their source to database-backed routing.
