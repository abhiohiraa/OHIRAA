# OHIRAA Page Design Guidelines

Use the current route and its closest implemented sibling as the source of truth. Global brand elements may be shared while page layouts retain their purpose-specific composition. The current route map is listed in [COMPONENT_INVENTORY.md](./COMPONENT_INVENTORY.md).

## Homepage

Use standard `Header` and `Footer`. The existing sequence is hero carousel, category browse, featured carousel, founder story, benefits, collection tiles, appointment, testimonials, FAQ and journal. Preserve the mix of high-impact campaign imagery, fine white/ivory surfaces and wine editorial sections. Use existing image assets and home section components. The homepage may show a one-time welcome offer modal to first-time visitors; keep its form preview explicit until a signup service is connected.

## Collection and category pages

`/collections/rings` and `/collections/earrings` are the implemented listing references. They use standard chrome, breadcrumb, centered serif heading, category pills, a left-side sliding filter drawer, search/sort controls, product grid and editorial tile. The drawer filters by category and price and applies selections to the listing. Product imagery is square; commerce card surfaces use warm ivory backgrounds and compact sans labels. Other slugs currently show a placeholder message, so do not imply those pages already have listing patterns.

## Product detail pages

`/products/eternal-solis-ring` is the only dedicated product detail page. Use the gallery plus information column, metal/size options, price, quantity and cart action, WhatsApp action, details accordions, price breakdown, reviews and recommendations. Follow its module-level control dimensions and behavior. Keep the current coral purchase-action family documented as a local commerce pattern.

## Lookbook pages

The lookbook is a distinct editorial subsystem with its own paper background, header/footer, breadcrumb, campaign typography and image-led storytelling. `/lookbook` lists stories; `/lookbook/bloom` uses a campaign hero, floral story, mosaic and product carousel. Preserve that intentional variation while using the self-hosted OHIRAA typefaces and project imagery. Other story URLs currently resolve through the generic catch-all placeholder.

## Editorial pages

Use the existing lookbook and journal modules for campaign and long-form storytelling. Prioritize original assets, considered crops, generous reading widths and restrained caption typography. Use editorial layouts where relevant without replacing global brand color, typography or interaction conventions.

## About pages

`/about-us` uses standard chrome around a dedicated editorial narrative: typographic hero, diamond journey, cut story, house facts and closing image. It is intentionally not the homepage founder split. Preserve its dedicated structure and asset choices.

## Contact pages

`/contact` is the appointment booking page. It uses standard chrome, breadcrumb, concierge image/card, consultation and collection choices, preferred date/time, contact fields, and a confirmation state. Match the contact CSS module and labels, focus states, and responsive stacking.

## Authentication pages

No dedicated authentication page exists. `/account` is served by the catch-all placeholder. When implemented, follow standard chrome and the typography, field, focus, spacing, and action patterns of contact/checkout; keep the purpose-specific form simple and accessible.

## Cart and checkout pages

The cart is currently a drawer (`CartDrawer`) connected to the shared provider; `/cart` is not a dedicated route and resolves to the catch-all placeholder. `/checkout` has a standalone wordmark/secure header and empty-cart state or checkout form with order summary. Preserve the compact, focused checkout shell and its current responsive order. Cart and checkout colors currently use local coral accents.

## Blog pages

`/journal` is a static editorial page with three brand-story articles sourced from approved OHIRAA material. The homepage journal leads to it. Keep article-specific heading and reading hierarchy, use original project imagery, and do not add fabricated dates, authors, or claims. This route is not connected to a CMS or an article archive.

## Shared requirements

- Read [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) before implementation.
- Reuse standard chrome unless the route is explicitly part of the independent lookbook or checkout shell.
- Use the appropriate page-specific stylesheet and avoid duplicating global rules.
- Keep the current implementation status clear: dedicated route, dynamic listing, or catch-all placeholder.
- Preserve metadata conventions and semantic landmarks.
