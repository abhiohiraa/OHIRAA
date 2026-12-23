# OHIRAA Page Design Guidelines

Use the current route and its closest implemented sibling as the source of truth. Global brand elements may be shared while page layouts retain their purpose-specific composition. The current route map is listed in [COMPONENT_INVENTORY.md](./COMPONENT_INVENTORY.md).

## Homepage

Use standard `Header` and `Footer`. The existing sequence is hero carousel, category browse, featured carousel, founder story, benefits, collection tiles, appointment, testimonials, FAQ and journal. Preserve the mix of high-impact campaign imagery, fine white/ivory surfaces and wine editorial sections. Use existing image assets and home section components. The homepage may show a one-time welcome offer modal to first-time visitors; keep its form preview explicit until a signup service is connected.

## Collection and category pages

`/rings`, `/necklaces`, `/bracelets`, `/earrings`, and `/for-him` are all implemented using the shared `CollectionListing` pattern (`src/components/collection-listing.tsx`) backed by `src/lib/collection-catalogs.ts`. They share standard chrome, the dark burgundy hero poster, breadcrumb, centered category pills (pre-selectable via `?category=`), left-side sliding filter drawer, search/sort controls, 4-column product grid (3 tablet, 2 mobile) with wishlist buttons, and inline editorial tiles. Product imagery is square (`#efeae2` backdrop with `mix-blend-mode: multiply` for studio shots) and compact sans labels. Other dynamic slugs fall back to placeholder UI.

## Product detail pages

`/products/eternal-solis-ring` is the only dedicated product detail page. Use the gallery plus information column, metal/size options, price, quantity and cart action, WhatsApp action, details accordions, price breakdown, reviews and recommendations. Follow its module-level control dimensions and behavior. Keep the current coral purchase-action family documented as a local commerce pattern.

## Lookbook pages

The lookbook is an editorial showcase featuring `/lookbook`, `/lookbook/bloom`, `/lookbook/amore`, and `/lookbook/grace`. All three collection pages use the shared `BloomHero`, `LookbookStorySection`, and editorial mosaic layout, populated verbatim from `src/lib/lookbook-collections.ts` (sourced from `e:\OHIRA others\look book.pdf`). `/lookbook/bloom` additionally renders `BloomProductCarousel`. Preserve the self-hosted OHIRAA typefaces, wine/gold/warm-ivory editorial palette, and project imagery.

## Editorial pages

Use the existing lookbook and journal modules for campaign and long-form storytelling. Prioritize original assets, considered crops, generous reading widths and restrained caption typography. Use editorial layouts where relevant without replacing global brand color, typography or interaction conventions.

## About pages

`/about-us` uses standard chrome around a dedicated editorial layout styled in `src/app/about-us/about-us.module.css`: split diagonal hero (`About OHIRAA` / `Where Heritage Finds Its Horizon.`), primary-wine (`--wine`) section (`AboutOfferings`: `The Journey Beyond Brilliance` with static left portrait and the diamond-industry experience paragraph revealed on scroll), asymmetric `Vision Beyond Boundaries` narrative with the bespoke `/assets/about/atelier-craftsmanship.jpg` workbench photo placed directly above the split dark velvet banner (`Driven By Purpose`) + warm ivory 3-metric strip (`AboutHouseFacts`: `19+`, `12+`, `8+` in `Bodoni Moda`), and the full-bleed monochrome closing OHIRAA banner. It is intentionally not the homepage founder split.

## Contact pages

`/contact` is the private concierge lead page. It uses standard chrome, breadcrumb, editorial jewellery image, name/email/phone fields, collection interest, optional message, consent, and direct contact links. Its form opens a prefilled email draft to `support@ohira.com`; direct server-side email delivery needs a configured mail service. Keep the wine, parchment and champagne palette, visible focus, and responsive image/form stacking.

## Authentication pages

No dedicated authentication page exists. `/account` is served by the catch-all placeholder. When implemented, follow standard chrome and the typography, field, focus, spacing, and action patterns of contact/checkout; keep the purpose-specific form simple and accessible.

## Cart and checkout pages

The cart is currently a drawer (`CartDrawer`) connected to the shared provider; `/cart` is not a dedicated route and resolves to the catch-all placeholder. `/checkout` has a standalone wordmark/secure header and empty-cart state or checkout form with order summary. Preserve the compact, focused checkout shell and its current responsive order. Cart and checkout colors currently use local coral accents.

## Blog pages

`/journal` is a static editorial page with three brand-story articles sourced from approved OHIRAA material. Journal detail pages restore a compact writer biography card after the article and link to `/journal/writers/blake-lapides`. The writer page pairs the supplied Blake Lapides profile and portrait with a searchable, filterable archive of the three current stories. Keep article-specific reading hierarchy and project imagery; do not add fabricated dates or claims. Journal data is static and not connected to a CMS.

## Shared requirements

- Read [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) before implementation.
- Use square corners for buttons and button-style links across routes. Use the shared `.site-breadcrumb` treatment for all breadcrumb trails; preserve each page's surrounding shell and spacing.
- Reuse standard chrome unless the route is explicitly part of the independent lookbook or checkout shell.
- Use the appropriate page-specific stylesheet and avoid duplicating global rules.
- Keep the current implementation status clear: dedicated route, dynamic listing, or catch-all placeholder.
- Preserve metadata conventions and semantic landmarks.
