# OHIRAA Responsive Design Guidelines

These rules document current implementation breakpoints. The project does not have one universal breakpoint set; keep component-specific behavior intact.

## Breakpoints in source

| Width | Current role |
|---|---|
| `<= 960px` | Lookbook-specific intermediate layout |
| `<= 900px` | Root/tablet adjustments; product/contact/checkout layout changes |
| `<= 760px` | Lookbook compact navigation/layout adjustments |
| `<= 700px` | Checkout mobile layout and header/summary reordering |
| `<= 640px` | Root storefront mobile header/nav, home sections, collections and footer; product/contact mobile rules |
| `<= 520px` | Cart drawer compact spacing |
| `<= 420px` | Checkout narrow-screen spacing and form controls |

The root storefront generally treats widths above 900px as desktop, 641–900px as tablet, and 640px or below as mobile. Some component CSS uses its own breakpoints listed above.

## Header and navigation

- Standard desktop header has announcement bar, centered wordmark, utility/actions row, then category navigation.
- After scrolling past the top header, a compact desktop bar slides down with the wordmark, all category links and utility actions. Keep its links usable at desktop and tablet widths.
- At <=640px the announcement bar and compact header remain visible; left utilities are hidden, menu toggle appears, wishlist/account are hidden, and category navigation becomes a fixed expandable panel.
- Mega-menu content is designed for desktop category browsing; preserve keyboard focus, Escape closing, and mobile menu controls.
- Lookbook header is separate and has its own responsive rules. Do not assume standard header styles apply.
- Checkout uses a minimal standalone header and adds/reflows its steps on small screens.
- Journal writer archive keeps its profile readable above a responsive article grid: three columns desktop, two tablet, one mobile. Its filter row can scroll horizontally on narrow screens, while the article search stays keyboard accessible.

## Layout and grids

- Standard page content commonly caps at 1220px with percentage-based side gutters; mobile home sections use 20–22px gutters.
- Home categories: five columns on desktop, then two columns on mobile with the last item centered.
- Benefit grid: three columns desktop, two mobile.
- Collection tiles: two-column grid at all current widths; tile height reduces on mobile.
- Testimonials: four desktop, two mobile. Footer: four desktop columns and two mobile columns with brand across the full row.
- Rings listing: four columns desktop, three at <=900px, two at <=640px.
- Product detail: two columns desktop and stacked gallery/details on mobile. Contact: two columns desktop and stacked at <=900px.
- Checkout: two columns desktop; at <=700px it becomes a vertical flow with order summary before form content. Narrow screens reduce padding and field gaps.
- Editorial lookbook/story and Bloom mosaic have their own breakpoints and should be preserved as bespoke layouts.

## Type and imagery

- Keep the existing clamp-based headings and explicit mobile type sizes. Do not apply one global reduction to all h1/h2 styles.
- Maintain image subject framing with `object-fit` and `sizes` values in existing Next Image usage. Mobile hero crops are purpose-specific.
- Use square product images and do not stretch campaign imagery; retain each section's chosen aspect ratio or fixed-height crop.

## Spacing, interaction and accessibility

- Reduce section padding and grid gaps at small widths using the owning stylesheet's current values.
- Allow category pills to scroll horizontally where already implemented; avoid forcing dense controls to wrap unpredictably.
- Keep tap targets, keyboard focus outlines, labels and semantic input grouping. Verify focus visibility on the chosen surface color.
- Honor `prefers-reduced-motion`; global CSS and cart/checkout modules already provide overrides.
- Verify important pages at desktop, tablet and mobile widths when implementing UI, with special attention to the homepage, collection, product detail, contact, lookbook and checkout patterns.
