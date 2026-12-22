# OHIRAA Design System (`design.md`)

> Source of truth for colors, typography, font assets, layout tokens, elevation, motion, and component styling used in the **OHIRAA** fine jewellery storefront (`src/app/fonts.css`, `src/app/globals.css`, `src/components/*`, and `public/assets/*`).

---

## 1. Brand Aesthetic & Design Direction

- **Brand Identity:** OHIRAA — *Timeless Elegance. Forever Yours.*
- **Visual Mood:** Warm luxury editorial minimalism pairing deep burgundy/wine (`#551629`, `#310b18`) with soft parchment and ivory surfaces (`#fcfcfc`, `#f6f0e5`, `#f2e5d1`, `#eaded4`), antique champagne-gold accents (`#b89462`, `#b47e50`), softly rounded controls and product cards, and editorial high-contrast serif typography.

---

## 2. Color System

### 2.1 Core CSS Custom Properties (`:root` in `src/app/globals.css`)

| Token | Hex | Swatch / Role | Primary Usage |
|---|---|---|---|
| `--wine` | `#551629` | Primary Brand / Deep Burgundy | Default `body` text, primary CTA buttons (`.search-form button`, `.newsletter button`), FAQ item text & borders, light collection tile text, footer contact SVG icons (`email-icon.svg`, `phone-icon.svg`) |
| `--wine-dark` | `#310b18` | Deep Wine / Aubergine | Journal section backdrop (`.journal`) |
| `--cream` | `#fcfcfc` | Page Canvas / Porcelain White | Global `body` background |
| `--warm` | `#eaded4` | Warm Taupe / Sand Border | Borders & dividers across inputs, `.review-card`, `.ornament-heading` rules, `.faq-item` dividers, `.site-footer` rules, `.newsletter` & `.social-links` borders, `.appointment-image` fallback |
| `--ink` | `#31272a` | Plum Charcoal | Carousel control text (`var(--ink)`) |
| `--muted` | `#806f71` | Muted Mauve-Taupe | Secondary muted copy (`.muted`, `.newsletter-note`, `.placeholder-page` body) |
| `--gold` | `#b89462` | Champagne / Antique Gold | Interactive hover text (`.category-nav a:hover`, `.header-left a:hover`, `.footer-column a:hover`), `:focus-visible` outline (`2px solid var(--gold)`), diamond ornament (`◇`) |

---

### 2.2 Surface, Neutral & Ink Palette

| Hex | Role | Where Used |
|---|---|---|
| `#ffffff` (`#fff`) | Pure White | Mobile header base, `.search-form` popover, `.site-footer`, `.light-tile` background, `.tile-button` fill, `.cart-count` border, hero indicator dots |
| `#fcfaf5` | Porcelain Cream | `.site-header` & `.header-main` background (matches `logo-ohiraa-wordmark.svg`) |
| `#faf6f0` | Linen Ivory | Founder section copy panel (`.founder-copy`) |
| `#fffdfa` | Soft Alabaster | Testimonial `.review-card` background |
| `#f5f4f2` | Neutral Stone | `.asset-slot`, `.category-card .asset-slot`, `.featured-item` image placeholder |
| `#f4f0ee` | Soft Blush Gray | `.light-tile .asset-slot` background |
| `#f2f1ef` | Warm Light Gray | Carousel "Previous" button background (`.carousel-controls button`, `.featured-controls button`) |
| `#f1e8e0` | Sand Tint | `.featured-gallery .asset-slot` |
| `#f2e5d1` | Warm Vellum (active) | `.journal-panel` background (overrides base `#f3e7d4`) |
| `#f0e8e2` | Hairline Sand | `.footer-bottom` top border, mobile `.category-nav` borders |
| `#ebe3d7` | Nav Hairline | Desktop `.category-nav` top border |
| `#e7dfd3` | Header Hairline | Desktop `.site-header` bottom border |
| `#dfd3cb` | Divider Taupe | Category `.section-rule span` horizontal line |
| `#e9e0d9` | Portrait Placeholder | `.review-author .asset-slot` fallback |
| `#181614` | Espresso Black | Desktop `.header-left`, `.country`, `.header-actions` text/icon color |
| `#171614` | Deep Charcoal | Desktop `.header-search` color |
| `#101315` | Near-Black Stroke | SVG strokes in `svg-account.svg` and `svg-shopping-bag.svg` |
| `#000000` (`black`) | Pure Black Stroke | SVG strokes in `search-icon.svg` and `wishlist.svg` |
| `#111111` (`#111`) | Obsidian | Featured carousel "Next" button background |
| `#20201e` | Charcoal Ink | `.featured h2` heading |
| `#332e29` | Umber Charcoal | Desktop `.category-nav` link text |
| `#340b18` | Dark Burgundy | `.logo` & `.footer-logo` text fallback |
| `#363339` | Slate Ink | Footer `.payments` text |
| `#444444` (`#444`) | Medium Charcoal | Featured carousel "Previous" arrow text |
| `#555555` (`#555`) | Neutral Slate | `.featured-caption` text |
| `#81786d` | Warm Gray-Brown | `.category-nav .lookbook-link` muted accent |

---

### 2.3 Editorial Section, Warm Gold & Accent Colors

| Hex | Role | Where Used |
|---|---|---|
| `#ffad40` / `#ffae4c` | Amber Gold Badge | `.cart-count` notification badge (`#ffae4c` base, `#ffad40` on desktop `>= 641px`) |
| `#b47e50` | Burnished Gold | Five-star rating SVG fill (`public/assets/testimonials/five-gold-stars.svg`) |
| `#ad8a51` | Antique Gold | CSS `.stars` fallback color |
| `#b58e6e` | Rose-Bronze | Footer link chevron (`›`) color (`.footer-column a span`) |
| `#b79c85` | Warm Camel | `.journal-image` placeholder background |
| `#fff5e9` | Warm Ivory Text | `.hero` foreground text |
| `#e9dacb` | Champagne Border | `.pill-button` border in Hero |
| `#fff8ed` | Soft Ivory Glow | `.benefits` text & `.brand-wordmark` color |
| `#f6e7d7` | Light Champagne Stroke | Benefits SVG icon strokes (`certified-brilliance.svg`, `complete-transparency.svg`, `complimentary-delivery.svg`, `effortless-returns.svg`, `lifetime-value-assurance.svg`, `timeless-luxury.svg`) |
| `#f0dcca` | Cream Peach | `.benefit-intro` paragraph text |
| `#e8d6c4` | Pale Sand | `.benefit-grid p` description text (`#f5e8da` base, `#e8d6c4` refined) |
| `#e5ccaa` | Warm Gold Symbol | `.benefit-symbol` fallback color |
| `#2e0e17` | Deep Espresso Wine | `.journal-panel` heading & base text (overrides `#4b2d29`) |
| `#45332e` | Roasted Umber | `.journal-panel p` body copy |
| `#35101f` | Dark Plum Stroke | Journal seal SVG ornament (`public/assets/journal/group.svg`) |
| `#856c59` | Bronze Taupe | `.seal` border fallback |
| `#663943` | Muted Plum | `.site-footer` base text color |
| `#524a45` | Warm Taupe Ink | `.review-copy` testimonial quote text (overrides `#69565a`) |
| `#69565a` | Dusty Plum | Base `.review-copy` text color |

---

### 2.4 Gradients, Alpha Overlays & Section Fallbacks

| Element | CSS Value |
|---|---|
| Default `.asset-slot` | `linear-gradient(145deg, #f6f1ed, #f0e7e2)` |
| `.hero` / `.hero-image` | Base `#98715a`; `linear-gradient(100deg, #4b3024 0%, #947454 48%, #725341 100%)` |
| `.hero-kicker span` | `#ffffff35` (~21% white rule) |
| `.founder-image` | `linear-gradient(135deg, #e0d8c8, #f5eee5)` |
| `.benefits` | Base `#4b281b`; `radial-gradient(ellipse at 65% 45%, #a96f43, #5d2d1d 50%, #381720)` |
| `.benefits::after` overlay | `linear-gradient(90deg, #23101565, #35171135 52%, #1f10124d)` |
| `.benefits > .eyebrow` border | `1px solid #ffffff45` |
| `.benefit-grid` row border | `1px solid #eaded466` |
| `.benefit-icon-frame` border | `1px solid #ead8bdad` |
| `.collection-tile` (1: Best Selling) | Base `#9b827e`; `.asset-slot` `linear-gradient(145deg, #eee8e2, #d6c7c1)` |
| `.collection-tile` (2: Antique Old Cut) | Base `#35343b`; `.asset-slot` `linear-gradient(135deg, #4b464d, #17171b)` |
| `.collection-tile` (4: Blue Ring Tray) | Base `#2a3e58`; `.asset-slot` `linear-gradient(135deg, #536d8a, #213856)` |
| `.appointment-image` | `linear-gradient(140deg, #c7aa93, #6b4939)` (and `#eaded4` refined) |
| `.journal` dot pattern | `background-color: var(--wine-dark)` (`#310b18`) + `radial-gradient(#e6c9ad22 1px, transparent 1px)` (`14px × 14px`) |
| `.journal-image` | `linear-gradient(130deg, #b59175, #51372f)` |

---

## 3. Font Families & Webfont Assets

All fonts are self-hosted in `public/assets/fonts/` and registered in `src/app/fonts.css` with `font-display: swap` and Latin unicode range (`U+0000-00FF` + typographic punctuation).

### 3.1 CSS Font Variables

| Variable | Stack | Hosted Font Files (`public/assets/fonts/`) | Weight / Style |
|---|---|---|---|
| `--display` | `'Bodoni Moda', Didot, serif` | `bodoni-moda-normal-400-700.woff2` | `400–700`, `normal` |
| `--serif` | `'Libre Caslon Display', Georgia, serif` | `libre-caslon-display-normal-400.woff2` | `400`, `normal` |
| `--sans` | `'DM Sans', Arial, sans-serif` | `dm-sans-normal-400-700.woff2` | `400–700`, `normal` |
| *(Direct family)* | `'Libre Baskerville', Georgia, serif` | `libre-baskerville-normal-400.woff2`<br>`libre-baskerville-italic-400.woff2` | `400`, `normal`<br>`400`, `italic` |
| *(Preloaded asset)* | `'Inter'` | `inter-normal-400.woff2` | `400`, `normal` *(registered in `fonts.css`; not currently assigned in `globals.css`)* |

---

## 4. Typography Scale & Hierarchy

Effective styles across desktop (`> 900px`), tablet (`641px–900px`), and mobile (`<= 640px`), accounting for CSS cascade order in `src/app/globals.css`.

### 4.1 Display & Section Headings

| Role / Selector | Font Family | Weight | Desktop Size / Line-Height | Mobile (`<= 640px`) | Tracking | Color |
|---|---|---|---|---|---|---|
| Hero Display Title (`.hero-copy h1`) | `--display` (`Bodoni Moda`) | `700` | `clamp(52px, 6.2vw, 82px)` / `1` | `clamp(52px, 6.2vw, 82px)` / `1` | `0.08em` | `#fff5e9` |
| Benefits Wordmark (`.brand-wordmark`) | `--display` (`Bodoni Moda`) | `400` | `clamp(52px, 5vw, 66px)` / `1` | `44px` / `1` | `0.17em` | `#fff8ed` |
| Placeholder Page Title (`.placeholder-page h1`) | `--serif` (`Libre Caslon Display`) | `400` | `46px` | `46px` | — | `var(--wine)` |
| Featured Section Heading (`.featured h2`) | `--serif` (`Libre Caslon Display`) | `400` | `41px` / `1.24` | `29px` / `1.2` | — | `#20201e` |
| Appointment Heading (`.appointment-copy h2`) | `--serif` (`Libre Caslon Display`) | `400` | `36px` | `29px` | — | `var(--wine)` |
| FAQ Heading (`.faq-section h2`) | `--serif` (`Libre Caslon Display`) | `400` | `36px` | `30px` | — | `var(--wine)` |
| Wordmark Text Fallback (`.logo`, `.footer-logo`) | `--display` (`Bodoni Moda`) | `600` | `34px` (`.logo`), `29px` (`.footer-logo`) | `25px` (`.logo`) | `0.08em` | `#340b18` |
| Founder Eyebrow (`.founder-copy .eyebrow`) | `--serif` (`Libre Caslon Display`) | `400` | `32px` | `27px` | `0.19em` *(inherited)* | `var(--wine)` |
| Testimonials Heading (`.ornament-heading h2`) | `--serif` (`Libre Caslon Display`) | `400` | `29px` | `25px` | — | `var(--wine)` |
| Journal Panel Heading (`.journal-panel h2`) | `--serif` (`Libre Caslon Display`) | `400` | `29px` / `1.1` | `26px` / `1.1` | — | `#2e0e17` |
| Hero Tagline (`.hero-tagline`) | `--serif` (`Libre Caslon Display`) | `400` | `26px` | `21px` | — | `#fff5e9` |
| Founder Subheading (`.founder-copy h2`) | `--serif` (`Libre Caslon Display`) | `400` | `25px` / `1.35` | `22px` / `1.35` | — | `var(--wine)` |
| Benefit Card Title (`.benefit-grid h3`) | `--serif` (`Libre Caslon Display`) | `400` | `21px` / `26px` | `15px` / `1.2` | — | `#fff8ed` |
| Collection Tile Caption (`.tile-caption`) | `--serif` (`Libre Caslon Display`) | `400` | `21px` | `15px` | — | `#fff` (or `var(--wine)` on `.light-tile`) |
| Footer Column Heading (`.footer-column h2`) | `--serif` (`Libre Caslon Display`) | `400` | `21px` | `18px` | — | `#663943` |
| Category Rule Heading (`.section-rule h2`) | `--display` (`Bodoni Moda`) | `400` | `20px` | `17px` | — | `var(--wine)` |
| Benefits Eyebrow (`.benefits > .eyebrow`) | `--serif` (`Libre Caslon Display`) | `400` | `18px` | `18px` | `0.08em` | `#fff8ed` |

### 4.2 Body, Editorial Copy, Navigation & UI Controls

| Role / Selector | Font Family | Weight / Style | Desktop Size / Line-Height | Mobile (`<= 640px`) | Tracking | Color |
|---|---|---|---|---|---|---|
| Benefits Intro (`.benefit-intro`) | `--sans` (`DM Sans`) | `400` | `18px` / `26px` | `13px` / `20px` | — | `#f0dcca` |
| Founder Body (`.founder-copy > p:not(.eyebrow)`) | `--serif` (`Libre Caslon Display`) | `400` | `18px` / `1.55` | `16px` / `1.55` | — | `var(--wine)` |
| Appointment Body (`.appointment-copy p`) | `--serif` (`Libre Caslon Display`) | `400` | `18px` / `1.55` | `16px` / `1.55` | — | `var(--wine)` |
| Testimonial Quote (`.review-copy`) | `'Libre Baskerville', Georgia, serif` | `400` `italic` | `17px` / `1.4` | `13px` / `1.45` | — | `#524a45` |
| FAQ Question (`.faq-item summary`) | `--sans` (`DM Sans`) | `400` | `17px` | `15px` | — | `var(--wine)` |
| Appointment Link (`.appointment-copy .text-link`) | `--sans` (`DM Sans`) | `400` | `17px` | `17px` | `0` | `var(--wine)` |
| Category Nav Link (`.category-nav`) | `--sans` (`DM Sans`) | `500` | `12px` (`11px` at `641–900px`) | `15px` | `0.08em` (`uppercase`) | `#fff8ed` |
| Announcement Bar (`.announcement-bar`) | `--sans` (`DM Sans`) | `400` | `12px` / `1` | `11px` | `0.03em` | `#fff8ed` |
| Category Card Label (`.category-card`) | `--serif` (`Libre Caslon Display`) | `400` | `16px` | `16px` | — | `var(--wine)` |
| Featured Caption (`.featured-caption`) | `--sans` (`DM Sans`) | `400` | `16px` / `27px` | `11px` / `1.5` | — | `#555` |
| Collection Subcaption (`.tile-subcaption`) | `--serif` (`Libre Caslon Display`) | `400` | `15px` | `12px` | — | `var(--wine)` |
| FAQ Answer (`.faq-item p`) | `--sans` (`DM Sans`) | `400` | `15px` / `1.6` | `14px` / `1.6` | — | `var(--wine)` |
| Body Default (`body`) | `--sans` (`DM Sans`) | `400` | `14px` | `14px` | — | `var(--wine)` |
| Benefit Card Description (`.benefit-grid p`) | `--sans` (`DM Sans`) | `400` | `14px` / `19px` | `11px` / `1.35` | — | `#e8d6c4` |
| Look Book Nav Link (`.category-nav .lookbook-link`) | `--sans` (`DM Sans`) | `500` | `12px` (`11px` at `641–900px`) | `15px` | `0.08em` | `#e5ccaa` |
| Hero Kicker (`.hero-kicker`) | `--sans` (`DM Sans`) | `400` | `13px` | `13px` | `0.2em` | `#fff5e9` |
| Underlined Text Link (`.text-link`) | `--sans` (`DM Sans`) | `400` | `13px` | `13px` | `0.08em` | `var(--wine)` |
| Footer Brand Tagline (`.footer-brand p`) | `--serif` (`Libre Caslon Display`) | `400` | `13px` / `1.5` | `13px` / `1.5` | — | `#663943` |
| Header Left & Country (`.header-left`, `.country`) | `--sans` (`DM Sans`) | `400` | `12px` (`11px` at `641–900px`) | hidden / `11px` | `0` | `#181614` |
| Hero Pill CTA (`.pill-button`) | `--sans` (`DM Sans`) | `400` | `12px` | `12px` | — | `#fff5e9` |
| Collection Tile CTA (`.tile-button`) | `--sans` (`DM Sans`) | `400` | `12px` | `12px` | — | `var(--wine)` |
| Review Author (`.review-author`) | `--sans` (`DM Sans`) | `400` | `12px` | `12px` | — | `var(--wine)` |
| Footer Nav Links (`.footer-column a`) | `--sans` (`DM Sans`) | `400` | `12px` | `11px` | — | `#663943` |
| Muted Description (`.muted`) | `--sans` (`DM Sans`) | `400` | `12px` | `12px` / `1.5` | — | `var(--muted)` |
| Cart Count Badge (`.cart-count`) | `--sans` (`DM Sans`) | `400` | `11px` (`>= 641px`), `12px` (`<= 640px`) | `12px` | — | `#fff` |
| Default Eyebrow (`.eyebrow`) | `--sans` (`DM Sans`) | `400` | `11px` | `11px` | `0.19em` | Inherited |
| Newsletter Button (`.newsletter button`) | `--sans` (`DM Sans`) | `400` | `11px` | `11px` | — | `#fff` |
| Newsletter Note (`.newsletter-note`) | `--serif` (`Libre Caslon Display`) | `400` | `11px` / `1.4` | `11px` / `1.4` | — | `var(--muted)` |
| Footer Copyright (`.footer-bottom`) | `--sans` (`DM Sans`) | `400` | `11px` | `10px` | — | `#663943` |
| Journal Panel Body (`.journal-panel p`) | `--sans` (`DM Sans`) | `400` | `10px` / `1.4` | `10px` / `1.4` | — | `#45332e` |

### 4.3 Project Button & Control Typography Standard

> **Design Rule:** Buttons and other button-shaped controls use softly rounded corners (`6px`) across storefront, editorial, and commerce pages to echo the product card image corners. Use pill shapes only where the existing component intentionally calls for them. Keep circular geometry for gallery dots, icon controls, badges, and image crops.

| Control | Shape & Dimensions | Font / Typography | Colors & Borders |
|---|---|---|---|
| **Primary Purchase (`ADD TO CART`, `CHECK OUT`)** | `height: 40px` (`44px` in cart drawer), `6px` corners, `padding: 0 22px` | `500 11px / 1 var(--sans)`, `letter-spacing: 0.08em`, `text-transform: uppercase` | Fill `#f29379` (hover `#e67e63`), text `#ffffff`, border `none` |
| **Secondary Outline (`VIEW SHOPPING CART`)** | `height: 44px`, `6px` corners, `padding: 0 22px` | `500 11px / 1 var(--sans)`, `letter-spacing: 0.08em`, `text-transform: uppercase` | Fill `transparent` (hover `#faf0ec`), border `1px solid #f29379`, text `#f29379` |
| **Secondary Action (`WhatsApp`)** | `height: 40px`, `6px` corners, `padding: 0 18px` | `500 12px / 1 var(--sans)` | Fill `#ffffff`, border `1px solid #e2d9d0` (hover `#231d18`), text `#231d18`, icon `#25d366` |
| **Quantity Stepper (`− 1 +`)** | `height: 40px`, `min-width: 104px`, `6px` corners, `padding: 0 12px` | `500 13px / 1 var(--sans)` (`17px` `−`/`+` controls) | Fill `#ffffff`, border `1px solid #e2d9d0`, text `#231d18` |
| **Ring Size Options (`5`–`10`)** | `32px × 32px`, `6px` corners | `500 12px / 1 var(--sans)` | Default: `transparent` fill, `1px solid #332e29`, text `#231d18`; Selected: `var(--wine)` (`#551629`) fill, `#ffffff` text |
| **Metal Preview Boxes** | `76px × 52px`, `border-radius: 6px` | Thumbnail preview | Fill `#f7f3ed`, border `1px solid #e7ddd3`; Selected: `1.5px solid #231d18` |
| **Review CTA (`Write a review`)** | `height: 36px`, `6px` corners, `padding: 0 22px` | `500 12px / 1 var(--sans)` | Fill `var(--wine-dark)` (`#310b18`, hover `var(--wine)`), text `#ffffff` |
| **Accordion Headers (`PRODUCT DETAILS`, etc.)** | `padding: 13px 2px` | `500 11px / 1.3 var(--sans)`, `letter-spacing: 0.06em`, `text-transform: uppercase` | Text `#231d18`, divider `1px solid #e7ddd3` |

---

## 5. Layout, Spacing, Radii & Elevation

### 5.1 Breakpoints & Container Widths
- **Desktop:** `> 900px`
- **Tablet:** `641px – 900px`
- **Mobile:** `<= 640px`
- **Primary Content Max-Width (`--content`):** `1220px` via `.section-pad`:
  `padding-left/right: max(4%, calc((100% - var(--content)) / 2))` (`20px` on `<= 640px`)
- **Other Container Constraints:**
  - Hero copy alignment: `max(6%, calc((100% - 1178px) / 2))`
  - Benefits grid: `min(872px, 100%)` (3 columns on desktop, 2 columns on `<= 640px`)
  - FAQ container: `max(8%, calc((100% - 960px) / 2))`
  - Footer main: `max(3.3%, calc((100% - 1240px) / 2))` (`4` columns `1.35fr 1fr 1fr 1fr` on desktop; `2` columns on `<= 640px`)

### 5.2 Section Heights & Grid Rhythms
- **Header:** `30px` announcement bar (`28px` mobile) + `60px` slim `.header-main` (`52px` mobile) + `38px` desktop category navigation. After scrolling beyond the top header, `.sticky-header-bar` slides in from above with the wordmark, all category links and utility actions; mobile retains its fixed expandable category panel.
- **Hero (`.hero`):** `681px` desktop, `540px` mobile
- **Shop by Category (`.category-section`):** `478px` desktop (`5`-column grid, `20px` gap, `256px` image cards); `2`-column grid on mobile with 5th item centered
- **Featured Carousel (`.featured`):** `min-height: 777px` (`551px` carousel / `472px` stage desktop; `370px` / `300px` mobile)
- **Founder / About Us (`.founder`):** `562px` height, `47% 53%` split (`45% 55%` tablet, `1fr` mobile)
- **Brand Benefits (`.benefits`):** `797px` height (`>= 650px` tablet, auto mobile)
- **Collections Grid (`.collections-grid`):** `2`-column seamless grid (`repeat(2, minmax(0, 1fr))`, `gap: 0`), `aspect-ratio: 1 / 1` square tiles (`height: auto`)
- **Appointment (`.appointment`):** `780px` `1fr 1fr` split (`600px` tablet, stacked mobile)
- **Testimonials (`.testimonials`):** `4`-column grid (`18px` gap desktop, `10px` tablet, `2`-column mobile), `.review-card` `min-height: 300px` (`270px` mobile)
- **FAQ (`.faq-section`):** `min-height: 432px`, accordion row `min-height: 64px` (`60px` mobile)
- **Journal (`.journal`):** `790px` `3`-column staggered editorial layout (`0px` / `97px` / `194px` top offsets on desktop; `0px` / `90px` / `175px` tablet; stacked mobile)
- **Footer (`.site-footer`):** `.footer-main` `min-height: 428px` + `.footer-bottom` `146px`

### 5.3 Border Radii

| Radius | Elements |
|---|---|
| `999px` | Footer `.newsletter` input capsule |
| `50%` | `.benefit-icon-frame` (`62px` / `52px`), `.review-portrait` (`54px`), `.social-links a` (`38px`), `.seal` (`38px`), `.cart-count` (`17px`) |
| `10px` | `.review-card` (`border: 1px solid #eaded4`) |
| `0px` | All `<button>` and button-style links, including `.best-sellers-cta`, `.pill-button`, product actions, carousel controls and ring-size options; `.tile-button`, `.collection-tile`, `.journal-panel`, `.category-card` |

### 5.4 Shadows & Focus Ring
- **Search Popover:** `box-shadow: 0 12px 30px #2a0b1820`
- **Collection Tile Caption:** `text-shadow: 0 1px 8px #0005`
- **Benefits Wordmark:** `text-shadow: 0 2px 18px #1d0b0790`
- **Accessibility Focus State:** `outline: 2px solid var(--gold); outline-offset: 4px;` on `button:focus-visible, a:focus-visible, input:focus-visible, summary:focus-visible`

### 5.5 Breadcrumbs

Use the shared `.site-breadcrumb` treatment on storefront, collection, product, contact, commerce, journal, policy and Look Book pages: DM Sans at `13px` desktop and `11px` on mobile, `10px` desktop and `7px` mobile gaps, muted taupe text and the same chevron separator. Keep route-specific surrounding layout spacing where the page needs it.

---

## 6. Motion & Interaction Tokens

- **Smooth Scrolling:** `html { scroll-behavior: smooth }`
- **Hero Cross-Fade (`.hero-slide`):** `opacity 0.5s ease`
- **Featured 5-Card Stage (`.featured-item`):**
  `transform 720ms cubic-bezier(.22, .72, .2, 1), opacity 460ms ease` with `touch-action: pan-y`
  - Active center (`0`): `scale(1)`, `opacity: 1`, `z-index: 2`
  - Adjacent (`-1`, `1`): `scale(0.34)`, `opacity: 0.84`
  - Outer (`-2`, `2`): `scale(0.31)`, `opacity: 0.58`
- **FAQ Accordion Marker:** `+` rotates `45deg` (`×`) when `details[open]`
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` sets `scroll-behavior: auto`, disables `.featured-item` transitions, and clamps all animations/transitions to `0.01ms`.

---

## 7. Iconography & Brand Assets (`public/assets/`)

- **Wordmarks:**
  - Header SVG: `/assets/logo-icons/logo-ohiraa-wordmark.svg` (`228px` desktop, `150px` mobile)
  - Benefits SVG: `/assets/benefits/logo-ohiraa-wordmark.svg` (`269.97 × 86.31`)
  - Footer Swan Wordmark PNG: `/assets/footer/ohiraa-swan-wordmark-export.png` (`168 × 135`)
- **Header & Footer Utility Icons:**
  - `/assets/logo-icons/search-icon.svg` (`29 × 29` desktop, `27 × 27` mobile)
  - `/assets/logo-icons/svg-account.svg` (`29 × 29`)
  - `/assets/logo-icons/wishlist.svg` (`30 × 27`)
  - `/assets/logo-icons/svg-shopping-bag.svg` (`29 × 25`)
  - `/assets/footer/email-icon.svg`, `/assets/footer/phone-icon.svg` (`24 × 24`, `#551629` stroke)
- **Benefit Line Icons (`50 × 50`, `#F6E7D7` stroke, rendered at `34 × 34` inside `62px` circular `#ead8bdad` frame):**
  - `certified-brilliance.svg`, `lifetime-value-assurance.svg`, `effortless-returns.svg`, `complete-transparency.svg`, `timeless-luxury.svg`, `complimentary-delivery.svg`
- **Decorative & Rating SVGs:**
  - `/assets/testimonials/five-gold-stars.svg` (`130 × 37`, `#B47E50` fill)
  - `/assets/journal/group.svg` (`37.95 × 37.95` rendered at `42 × 42`, `#35101F` stroke)
  - `/assets/hero/slide1-indicator.svg`, `slide2-indicator.svg`, `slide3-indicator.svg` (`10 × 10` active / `8 × 8` inactive)

---

## 8. Audit Notes: Current Implementation Boundaries

This section records implementation details observed in the current source and rendered routes. Treat these as audit findings, not as approval to broaden or normalize the existing visuals.

### 8.0 Architecture Observed

The app uses Next.js `16.5.1`, React `19.2.0`, TypeScript, App Router route files, global CSS, and CSS Modules. Tailwind is not present in the package manifest or audited stylesheets. `.env.example` names future Supabase variables, but no Supabase client, package, or integration was found. Treat the installed project architecture as authoritative when extending it; do not assume the requested prompt's Tailwind/Supabase services are already wired.

### 8.1 Shared Brand Tokens and Local Palettes

The shared storefront tokens are defined in `src/app/globals.css`: `--wine: #551629`, `--wine-dark: #310b18`, `--cream: #fcfcfc`, `--warm: #eaded4`, `--ink: #31272a`, `--muted: #806f71`, `--gold: #b89462`, plus `--serif`, `--display`, `--sans`, and `--content: 1220px`. `src/app/fonts.css` self-hosts Bodoni Moda, Libre Caslon Display, DM Sans, Libre Baskerville, and Inter; Inter is registered but not assigned by the global stylesheet.

The application also has meaningful route-level styling layers. The lookbook uses local `--lb-*` tokens and its own paper/ink treatment; contact, checkout, product, collection, and cart-drawer modules declare direct colors and/or local variables. A blush coral (`#f29379`, hover `#e67e63`) is used for several commerce and form primary actions, while the shared global system uses wine/gold. These are real implementation differences and should be retained in the inventory until a separately approved design correction is made.

### 8.2 Shared Button Patterns Found in Source

Button rules are distributed across global CSS and CSS modules rather than exposed as a single Button component. Reuse the closest current pattern and its owning stylesheet:

| Pattern | Current source behavior | Source |
|---|---|---|
| Hero CTA | Transparent ivory outline, square 46px height, DM Sans, arrow | `src/app/globals.css` (`.pill-button`) |
| Collection tile CTA | White/light fill over image, square corners, compact sans label | `src/app/globals.css` (`.tile-button`) |
| Product purchase CTA | Coral fill `#f29379`, white uppercase 11px DM Sans, 40px high, full flex width; hover `#e67e63` | `src/components/product-pages.module.css` |
| Product auxiliary CTA | White square control, fine warm border, dark text; WhatsApp green icon | product CSS module |
| Collection/contact choice controls | White surface, warm border, 36–38px height; selected state is coral or wine depending on control; square corners | collection/contact CSS modules |
| Checkout primary CTA | Coral fill, white uppercase 11px sans, 46px minimum height, square corners | `src/components/checkout-page.module.css` |
| Newsletter CTA | Wine fill, white text, square corners | `src/app/globals.css` |
| Review CTA | Dark-wine fill, white compact sans, 36px height, square corners | product CSS module |

There is no project-wide disabled-state specification or shared button component in the audited source; specify accessible disabled states when implementing a new interactive control, and do not claim a shared treatment exists.

### 8.3 Current Responsive and Interaction Rules

The root storefront uses 900px and 640px media boundaries. Lookbook-specific rules also use 960px and 760px. Product and contact CSS modules use 900px/640px; checkout uses 900px, 700px, and 420px; cart drawer uses 520px. Preserve the owning page's responsive rules rather than forcing every route into the root breakpoints.

Observed interaction patterns include a sticky category navigation, hover/focus mega menus, mobile navigation drawer, search popover, hero cross-fade and slide selectors, featured-product carousel, image scale on product cards, product gallery selection/zoom, accordions, cart drawer slide/fade, form selected pills, and reduced-motion overrides in global CSS and cart/checkout modules.

### 8.4 Consistency Findings to Keep Visible

- Primary action colors differ: shared wine/gold versus commerce/contact/checkout coral.
- Product/collection/contact/checkout modules use the `#231d18` ink family and many hard-coded warm neutrals, while root tokens name `--wine` as the default body text.
- Lookbook pages use a separate header/footer and local palette; this is a deliberate editorial shell in current source.
- Homepage/storefront header is not rendered by checkout; checkout has a standalone wordmark and secure-checkout header.
- Footer/header behavior differs between the standard chrome and Lookbook chrome.
- The current source has no reusable generic Button, Breadcrumb, ProductCard, Modal, or FormField component; similar markup is locally owned by feature components.
- Some destinations resolve to placeholder UI; see `PAGE_DESIGN_GUIDELINES.md` and the route inventory in this documentation set.

### 8.5 Do and Don't

**Do** read the owning page and stylesheet, use existing CSS custom properties when they match the intended role, source imagery from `public/assets/`, preserve route-specific layout intent, provide keyboard focus and semantic labels, and include reduced-motion behavior for meaningful motion.

**Don't** introduce a new palette, font, radius, shadow, or animation without evidence in the existing system; copy a page's local color into global tokens without a deliberate migration; assume coral is the global brand primary; replace the distinct lookbook shell with storefront chrome; or document placeholder routes as completed page designs.

### 8.6 Rendered Review Notes

The local app was visually reviewed at desktop (`1280 × 800`), tablet (`768 × 1024`), and mobile (`390 × 844`) widths. Screenshots covered the home page at all three sizes, ring listing at desktop and tablet, product detail and contact at desktop and mobile, checkout at desktop, and the lookbook index/Bloom editorial at desktop and mobile.

The home page, ring listing, product detail, contact form, empty checkout, and Bloom hero rendered with their referenced campaign/product assets in the inspected views. In the first desktop snapshots, the Look Book index's first story image and the About hero's referenced image were not visibly rendered, although their asset references exist in source. Treat those as render observations to re-check after a settled page capture, not as proof of missing files. At mobile width the separate lookbook wordmark appeared clipped in the header; verify its intended crop before changing that editorial header.

The audit did not submit forms, add/remove cart items, or validate off-site links. Routes without dedicated implementations were inspected from source and are documented as placeholders rather than being treated as page designs.
