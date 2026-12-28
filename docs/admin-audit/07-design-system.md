# Design system

Source references include src/app/globals.css, src/app/fonts.css, scoped component styles and docs/DESIGN_SYSTEM.md.

- **Implemented** — Brand tokens include --wine #551629, --wine-dark #310b18, --cream #fcfcfc, --warm #eaded4, --ink #31272a, --muted #806f71 and --gold #b89462.
- **Implemented** — Local Bodoni Moda, DM Sans, Inter, Libre Baskerville and Libre Caslon Display font faces in fonts.css.
- **Implemented** — Rounded buttons, bordered inputs, fine dividers, editorial cards and icon assets. See product-pages.module.css, cart-drawer.module.css and checkout-page.module.css for component-specific styling.
- **Implemented** — Listing grids commonly use four desktop, three tablet and two mobile columns with 900px and 640px breakpoints. Checkout and editorial pages have distinct responsive layouts.
- **Unable to verify** — A separate dark-mode system was not established. Admin tables and dense forms have no dedicated component system.

## Proposed admin presentation
Use a separate responsive shell with a compact sidebar, clear form labels, neutral tables and restrained wine accents. Use gold sparingly and retain visible focus and reduced-motion conventions. Preserve bespoke storefront, lookbook and checkout layouts. Validate desktop, tablet and mobile during implementation. See docs/COMPONENT_INVENTORY.md, docs/PAGE_DESIGN_GUIDELINES.md and docs/RESPONSIVE_DESIGN_GUIDELINES.md.

