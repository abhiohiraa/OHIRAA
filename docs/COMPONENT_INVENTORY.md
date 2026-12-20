# OHIRAA Component Inventory

Inventory based on source inspection of `src/components/` and the route files under `src/app/`.

## Shared commerce chrome

| Component | Source | Purpose and current variants | Interaction and responsive behavior |
|---|---|---|---|
| `Header` | `src/components/chrome.tsx` | Announcement strip, utility links, OHIRAA wordmark, search, account, wishlist, bag, category nav and mega menus. Category menus: Rings, Necklaces, Bracelets, Earrings, For Him; browse tabs: Category, Price, Metal Tone. | Client component; sticky nav state, hover/focus/click menus, Escape close, search form, mobile menu, cart opening. At <=640px category nav becomes a fixed mobile menu and utility links collapse. |
| `Footer` | `src/components/chrome.tsx` | Brand, newsletter, socials, policy/service columns, contact and payment marks. | Newsletter currently presents a local not-connected message; responsive columns become two-column on mobile. |
| `CollectionDiscovery` (private) | `src/components/chrome.tsx` | Discovery banner inside mega-menu filtering modes. | Link closes menu through caller callback. |
| `FooterColumn` (private) | `src/components/chrome.tsx` | Repeated footer navigation group. | Responsive styling is inherited from footer. |
| `LookBookHeader` | `src/components/lookbook-chrome.tsx` | Standalone editorial header; standard and `bloom` variants. | Separate nav arrangement for Bloom; currently separate account/wishlist/cart/search destinations from standard chrome. Global lookbook-specific styles. |
| `LookBookFooter` | `src/components/lookbook-chrome.tsx` | Editorial footer; standard and Bloom variants. | Distinct social/legal layouts and styling from `Footer`. |

## Home and editorial content

| Component | Source | Purpose and variants | Interaction and responsive behavior |
|---|---|---|---|
| `HeroCarousel` | `src/components/home-interactions.tsx` | Home campaign carousel with Signature, Black Friday, Quiet Luxury slides. | Client-side slide selection and transitions; mobile shows crop and dots. |
| `WelcomeOfferModal` | `src/components/welcome-offer-modal.tsx` | One-time first-visit welcome offer shown on the homepage with editable offer copy and a contact form preview. | Dismissible with Escape, backdrop or close button; traps keyboard focus; respects reduced motion. Form details are not submitted or stored until an integration is added. |
| `FeaturedCarousel` | `src/components/home-interactions.tsx` | Home Look Book symmetric infinite-slide carousel (`BLOOM`, `AMORE`, `GRACE`) pairing a studio product photo and corner title on the left with an editorial portrait on the right, flanked by grey monochrome adjacent-collection pieces. | Seamless cloned flex track (`820ms`), auto-advance (`4.2s`, pauses on hover/`prefers-reduced-motion`), clickable grey flanks, progress line/dot/counter (`1/3`), keyboard arrows, and touch swipe (`lookbook-showcase.module.css`). |
| `HomeInteractions` | `src/components/home-interactions.tsx` | Home FAQ interaction wrapper. | Native `<details>`/`<summary>` disclosure controls. |
| `CategorySection` | `src/components/home-sections.tsx` | Five category poster cards (`Rings`, `Earrings`, `Necklaces`, `Bracelets`, `For Him`) with bottom neutral scrim and overlay titles. | 6-column centered pyramid (`3` row 1, `2` centered row 2) with `12px` matte gap (`category-section.module.css`); `2×2` + centered 5th card on mobile. |
| `FeaturedSection` | same | Homepage Look Book collections showcase (`THE LOOK BOOK COLLECTIONS`). | Full-bleed symmetric stage: grey left flank, vivid center pair, grey right flank; tablet shows 1 flank piece per side, mobile shows center pair side by side. |
| `FounderSection` | same | Editorial founder/about split. | Two-column image/copy, stacked mobile. |
| `BenefitsSection` | same | Brand promise panel with six benefit icons. | Three columns desktop, two on mobile; image/overlay background. |
| `CollectionsSection` | same | Four image collection tiles. | Two-column square grid desktop; two columns with reduced tile height on mobile. |
| `AppointmentSection` | same | Appointment image and CTA. | Split desktop, stacked mobile. |
| `TestimonialsSection` | same | Four testimonial cards. | Four columns desktop, two columns mobile. |
| `FAQSection` | same | Frequently asked questions. | Disclosure list; 60–64px minimum question rows. |
| `JournalSection` | same | Featured brand story with related journal links. | Asymmetric image-and-copy feature; stacks on mobile. |
| `JournalPage` | `src/app/journal/page.tsx` | Static editorial journal with three brand-story articles. | Standard storefront chrome; anchor index; alternating image and reading layouts, stacked on mobile. |
| `DesignImage` (private) | same | Shared home-section image wrapper and fallback styling. | Next Image; cover/contain option. |
| `BloomHero` | `src/components/bloom-hero.tsx` | Lookbook Bloom feature hero. | Client slide controls, campaign image and copy; responsive layout in global stylesheet. |
| `BloomProductCarousel` | `src/components/bloom-product-carousel.tsx` | Bloom product cards and collection CTA. | Carousel controls; responsive product count/layout. |
| `AboutJourney` | `src/components/about-journey.tsx` | About page diamond journey timeline/content. | Used inside the About page journey section. |

## Product and collection components

| Component | Source | Purpose and variants | Interaction and responsive behavior |
|---|---|---|---|
| `RingsListing` | `src/components/rings-listing.tsx` | Rings collection with category pills, a left-side filter drawer, search, sorting, product grid and editorial tile. | Client filtering; 4 columns desktop, 3 tablet, 2 mobile. Styles are scoped in `product-pages.module.css`. |
| `EarringsListing` | `src/components/earrings-listing.tsx` | Earrings collection with category/product cards, a left-side filter drawer and editorial tile. | Client filtering and listing controls; same module family as rings. |
| `CollectionFilterDrawer` | `src/components/collection-filter-drawer.tsx` | Shared category and price filters for implemented collection listings. The Rings drawer also lists future product attributes. | Left-side modal drawer with apply/reset, Escape and backdrop close, focus handling, and responsive full-height panel. Future ring attributes remain disabled until catalog metadata is available. Styles are scoped in `product-pages.module.css`. |
| `EternalSolisProduct` | `src/components/eternal-solis-product.tsx` | Product detail with gallery, variants, size, quantity, purchase, accordions, price breakdown, reviews and recommendations. | Client state for gallery/options/cart/review notice; two-column desktop, stacked mobile. |
| `CartProvider`, `useCart`, `CartDrawer` | `src/components/cart-context.tsx` | Shared cart state/provider and slide-out cart. | Client context; quantity/remove, promo selector, gift option, checkout links, empty state; drawer adapts below 520px. Styles in `cart-drawer.module.css`. |

## Contact and checkout

| Component | Source | Purpose and variants | Interaction and responsive behavior |
|---|---|---|---|
| `ContactAppointment` | `src/components/contact-appointment.tsx` | Appointment booking form with consultation, collection, preferred date/time, contact details, and confirmation view. | Client form state; image/form two-column desktop, stacked <=900px; module styles. |
| `CheckoutPage` | `src/components/checkout-page.tsx` | Standalone checkout shell; empty-cart state or delivery/payment form and order summary. | Client form and cart state; two-column desktop, summary-first stacked mobile; breakpoints 900/700/420px. |

## Styling ownership

- Global/storefront/lookbook styles: `src/app/globals.css`; fonts: `src/app/fonts.css`.
- Editorial category poster grid: `src/components/category-section.module.css`
- Lookbook symmetric carousel: `src/components/lookbook-showcase.module.css`
- Product and collection CSS module: `src/components/product-pages.module.css`.
- Cart drawer: `src/components/cart-drawer.module.css`.
- Contact appointment: `src/components/contact-appointment.module.css`.
- Checkout: `src/components/checkout-page.module.css`.
- No generic shared Button, Breadcrumb, ProductCard, Modal, or FormField component exists in the audited source. Similar UI remains feature-local.

## Route files

There are nine route files: `/`, `/about-us`, `/checkout`, `/collections/[slug]`, `/contact`, `/lookbook`, `/lookbook/bloom`, `/products/eternal-solis-ring`, and `/[...path]`. `/collections/rings` and `/collections/earrings` have listing implementations; other collection slugs use placeholder UI. The catch-all provides placeholder UI for routes without dedicated files, except `about-us` which it delegates to the About page.

The prompt describes Supabase as part of the stack, and `.env.example` contains empty future-use Supabase variable names. No Supabase client, integration, or dependency was found in the audited app source/package manifest, so do not treat database or authentication functionality as currently implemented.
