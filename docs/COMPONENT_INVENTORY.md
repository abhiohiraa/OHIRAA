# OHIRAA Component Inventory

Inventory based on source inspection of `src/components/` and the route files under `src/app/`.

## Shared commerce chrome

| Component | Source | Purpose and current variants | Interaction and responsive behavior |
|---|---|---|---|
| `Header` | `src/components/chrome.tsx` | Announcement strip, utility links, OHIRAA wordmark, search, account, wishlist, bag, category nav and mega menus. Category menus: Rings, Necklaces, Bracelets, Earrings, For Him; browse tabs: Category, Price, Metal Tone. | Client component; after scrolling, a compact full-width desktop header with all categories and utility actions slides in. Hover/focus/click menus, Escape close, search form, mobile menu and cart opening. At <=640px category nav becomes a fixed mobile menu and utility links collapse. |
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
| `JournalWriterArchive` | `src/components/journal-writer-archive.tsx` | Writer archive with category filters, article search, and the writer’s story cards. | Client-side filtering and search over the static journal dataset; category row scrolls on narrow screens. |
| `JournalWriterCard` | `src/components/journal-writer-card.tsx` | Writer biography card at the end of journal articles, linked to the writer archive. | Uses the shared writer details and portrait; stacks cleanly on mobile. |
| `DesignImage` (private) | same | Shared home-section image wrapper and fallback styling. | Next Image; cover/contain option. |
| `BloomHero` | `src/components/bloom-hero.tsx` | Look Book editorial hero supporting `BLOOM`, `AMORE`, and `GRACE` collections with PDF-sourced taglines, opening verses, and slide controls. | Client slide controls, campaign image and copy; responsive layout in global stylesheet. |
| `LookbookStorySection` | `src/components/lookbook-story-section.tsx` | Displays each Look Book collection's complete poem verbatim from `src/lib/lookbook-collections.ts` with centered stanzas, wine/gold hairline heading, and closing couplet. | 2/3 columns desktop, single column `<=900px`. Styles in `lookbook-story.module.css`. |
| `BloomProductCarousel` | `src/components/bloom-product-carousel.tsx` | Bloom Collection showcase with OHIRAA-themed framed product cards, wishlist toggle, responsive tablet carousel arrows, and wine pill CTA. | 4-column grid desktop, horizontal scroll-snap carousel tablet (`<=900px`), 2-column grid mobile (`<=640px`). Styles in `bloom-product-carousel.module.css`. |
| `AboutOfferings` | `src/components/about-offerings.tsx` | About page primary-wine "The Journey Beyond Brilliance" experience narrative. | Left label + static square portrait beside the diamond-industry experience paragraph, revealed on scroll with reduced-motion support; styles in `src/app/about-us/about-us.module.css`. |
| `AboutHouseFacts` | `src/components/about-house-facts.tsx` | About page split dark photographic banner and warm ivory metrics strip (`19+`, `12+`, `8+`). | Animated count-up on scroll with reduced-motion fallback; styles in `src/app/about-us/about-us.module.css`. |
| `AboutJourney` | `src/components/about-journey.tsx` | Legacy interactive diamond journey tabs component (retained in repo, no longer rendered on `/about-us`). | Previously used inside the About page journey section. |

## Product and collection components

| Component | Source | Purpose and variants | Interaction and responsive behavior |
|---|---|---|---|
| `CollectionListing` | `src/components/collection-listing.tsx` | Shared collection listing layout used by all category pages: hero poster, breadcrumb, category pills, left-side filter drawer, search, sort, product grid, inline editorial posters, and wishlist buttons. | Client filtering; 4 columns desktop, 3 tablet, 2 mobile. Styles are scoped in `product-pages.module.css`. |
| `RingsListing` | `src/components/rings-listing.tsx` | Rings collection wrapper configuring `CollectionListing` with ring categories, price filters, future attribute groups, and editorial posters. | Reuses `CollectionListing` and `product-pages.module.css`. |
| `NecklacesListing` | `src/components/necklaces-listing.tsx` | Necklaces collection wrapper configuring `CollectionListing` with 8 necklace subcategories, hero poster, price filters, and editorial posters. | Reuses `CollectionListing` and `product-pages.module.css`. |
| `BraceletsListing` | `src/components/bracelets-listing.tsx` | Bracelets collection wrapper configuring `CollectionListing` with 4 bracelet subcategories, hero poster, price filters, and editorial posters. | Reuses `CollectionListing` and `product-pages.module.css`. |
| `EarringsListing` | `src/components/earrings-listing.tsx` | Earrings collection wrapper configuring `CollectionListing` with 4 earring subcategories, hero poster, price filters, and editorial posters. | Reuses `CollectionListing` and `product-pages.module.css`. |
| `ForHimListing` | `src/components/for-him-listing.tsx` | For Him collection wrapper configuring `CollectionListing` with 7 men's subcategories, hero poster, price filters, and an editorial poster. | Reuses `CollectionListing` and `product-pages.module.css`. |
| `CollectionSeoContent` | `src/components/collection-seo-content.tsx` | Server-rendered collection editorial sections, style links, native `<details>` FAQ accordion, and related collections grid (`Explore More Jewellery`). Renders below the product listing when published SEO content exists. | Uses `CollectionReadMore` (`src/components/collection-read-more.tsx`) for optional accessible Read More / Read Less while keeping complete HTML in SSR DOM. Styles in `collection-seo-content.module.css`. |
| `CollectionSeoEditor` | `src/components/admin/collections/collection-seo-editor.tsx` | Admin editor for Collection Content & SEO (`/admin/collections/[id]/seo`): intro, rich-text body, configurable ordered sections, style links, FAQs, related collections, Shopify-style search preview, word count, draft/publish, and authenticated preview. | Backed by `/api/admin/collection-seo` and Supabase `public.collections` + trigger-synced `public.collection_seo_published`. |
| `CollectionFilterDrawer` | `src/components/collection-filter-drawer.tsx` | Shared shortlisted filter drawer for all collection listings (`Rings`, `Necklaces`, `Bracelets`, `Earrings`, `For Him`, plus curated Best Sellers, Special Offers, and Lookbook collections). | Left-side modal drawer with apply/reset, Escape and backdrop close, focus handling, and responsive full-height panel. Renders only the shortlisted attributes from `Filter Attribute final.xlsx` (`Sub Category`, `Metal Color`, `Metal Purity`, `Diamond Shape`, `Diamond Color`, `Fancy Diamond Color`, `Diamond Clarity`, dual-handle `Price` range slider with min/max inputs, `Color Intensity`, `Gemstone Type`, `Gemstone Shape`, `Stone Setting`, `Collection`), with inline SVG shape/gemstone icons in `src/components/filter-visuals.tsx` and URL query sync via `src/lib/filter-config.ts`. Styles are scoped in `product-pages.module.css`. |
| `EternalSolisProduct` | `src/components/eternal-solis-product.tsx` | Universal category-aware product detail page with gallery, title, short description, price directly after the short description, dynamic variant selectors (`Metal Color`, `Metal Purity`, `Diamond Clarity`, and category-specific size/length only when applicable), quantity, purchase, dynamic `PRODUCT DETAILS` accordion, category-aware `SIZING GUIDE`, price breakdown, reviews and recommendations. | Client state for gallery/options/cart/review notice; attribute definitions, unit formatting, and sizing copy centralized in `src/lib/product-attributes.ts`; two-column desktop, stacked mobile. |
| `CartProvider`, `useCart`, `CartDrawer` | `src/components/cart-context.tsx` | Shared cart state/provider and slide-out cart. | Client context; quantity/remove, promo selector, gift option, checkout links, empty state; drawer adapts below 520px. Styles in `cart-drawer.module.css`. |

## Contact and checkout

| Component | Source | Purpose and variants | Interaction and responsive behavior |
|---|---|---|---|
| `ContactLeadForm` | `src/components/contact-appointment.tsx` | Editorial concierge lead form with name, email, phone, collection interest, optional message, consent, and direct contact links. | Responsive image/form split; submission opens a prefilled email draft to `support@ohira.com` because no mail delivery service is configured. |
| `CheckoutPage` | `src/components/checkout-page.tsx` | Standalone checkout shell; empty-cart state or delivery/payment form and order summary. | Client form and cart state; two-column desktop, summary-first stacked mobile; breakpoints 900/700/420px. |

## Styling ownership

- Global/storefront/lookbook styles: `src/app/globals.css`; fonts: `src/app/fonts.css`.
- Cross-route breadcrumb appearance: `.site-breadcrumb` in `src/app/globals.css`; route markup keeps its own hierarchy and page spacing.
- Editorial category poster grid: `src/components/category-section.module.css`
- Lookbook symmetric carousel: `src/components/lookbook-showcase.module.css`
- Lookbook story poem & editorial CTA: `src/components/lookbook-story.module.css`.
- Bloom Collection carousel: `src/components/bloom-product-carousel.module.css`.
- Product and collection CSS module: `src/components/product-pages.module.css`.
- Cart drawer: `src/components/cart-drawer.module.css`.
- Contact lead page: `src/components/contact-appointment.module.css`.
- Checkout: `src/components/checkout-page.module.css`.
- `StorefrontProductCard` (`src/components/storefront-product-card.tsx`) is shared by collection listings and journal article product shelves, using the collection card styling, price, and wishlist behavior.

## Route files

There are dedicated route files for `/`, `/about-us`, `/account`, `/cart`, `/checkout`, `/contact`, `/journal`, `/journal/[slug]`, `/journal/writers/blake-lapides`, `/lookbook`, `/lookbook/bloom`, `/lookbook/amore`, `/lookbook/grace`, `/policies`, `/products/eternal-solis-ring`, `/products/[slug]`, `/search`, `/wishlist`, `/sitemap.xml` (`src/app/sitemap.ts`), `/[slug]`, `/[slug]/[subcategory]`, and `/[...path]`. Product detail pages resolve canonically at `/products/{product-slug}` (with `308` redirects from legacy `?item=` URLs and `404` for unknown slugs) and render a fixed breadcrumb and `BreadcrumbList` JSON-LD strictly from the product's primary category and primary subcategory. Category/subcategory routes resolve at `/{category}` and `/{category}/{subcategory}` (with permanent `308` redirects from legacy `?category=` URLs and known legacy aliases, and `404` for invalid paths). All canonical URL builders, slugs, aliases, and JSON-LD helpers are centralized in `src/lib/subcategory-routes.ts`; all five collection catalogs and product breadcrumb resolution live in `src/lib/collection-catalogs.ts`.

The prompt describes Supabase as part of the stack, and `.env.example` contains empty future-use Supabase variable names. No Supabase client, integration, or dependency was found in the audited app source/package manifest, so do not treat database or authentication functionality as currently implemented.
