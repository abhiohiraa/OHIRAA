# OHIRAA — Project Workflow & Product Specification

> Living project document. This file consolidates the OHIRAA requirements and decisions known as of **15 December 2026**. Update it when a decision is confirmed.  
> **Evidence labels:** **Confirmed** = explicitly stated or present in supplied project files; **Direction** = a clear design/product direction from discussions; **Proposed** = sensible implementation guidance that still needs product confirmation; **Open** = not yet specified.

---

## 1. Project overview

**Project:** OHIRAA  
**Domain:** `ohiraa.com` (owned; confirmed)  
**Product:** Premium contemporary fine-jewellery / diamond-jewellery brand and international-facing e-commerce website.  
**Current stage:** Design work is being developed in Figma. Approved designs are to be implemented in the codebase.  
**Primary objective:** Build a polished, trustworthy, premium online jewellery experience that presents OHIRAA's collections and brand story, supports product discovery, and is ready to grow into international direct-to-customer commerce.

The website should feel like a luxury jewellery brand—not a generic marketplace template. Prioritize strong jewellery photography, editorial layouts, refined typography, deliberate whitespace, clear product information, and a consistent shopping journey.

## 2. Brand foundation and approved source content

Use the supplied brand PDFs as the source of truth for brand claims and copy. Do not invent certifications, guarantees, materials, origin claims, or business statistics.

### Brand facts

- **19+ years** of diamond-industry experience.
- Expertise across **12+ distinctive diamond shapes**.
- International outlook across **8+ markets**.
- Experience spans sourcing, precision manufacturing, cutting, polishing, and fine-jewellery creation.

### Brand positioning

OHIRAA combines diamond expertise, technical knowledge, refined craftsmanship, distinctive design, and contemporary luxury.

### Brand vision — source wording

> OHIRAA envisions a distinguished presence in the global fine-jewellery industry, bringing together diamond expertise and contemporary luxury. With an international outlook across 8+ markets, we aspire to build meaningful global partnerships, embrace evolving design perspectives and introduce exceptional craftsmanship to a wider world.

### Brand mission — source wording

> Our mission is to redefine modern fine jewellery through exceptional craftsmanship, distinctive designs and an unwavering commitment to innovation. We aim to create meaningful jewellery that reflects personal expression, enduring beauty and contemporary elegance.

### About Us — source wording / narrative

The supplied **ABOUT US.pdf** organizes the story under:
- **The Journey Beyond Brilliance** — 19+ years of industry experience and knowledge across the diamond journey, from sourcing and precision manufacturing to cutting, polishing, and fine-jewellery creation; expertise spanning 12+ diamond shapes.
- **Vision Beyond Boundaries** — global fine-jewellery ambition, international outlook across 8+ markets, meaningful partnerships, evolving design perspectives, and exceptional craftsmanship.
- **Driven By Purpose** — exceptional craftsmanship, distinctive designs, innovation, personal expression, enduring beauty, and contemporary elegance.

Suggested closing line from the source: **“Where Heritage Finds Its Horizon.”**

### Brand promise / trust points

The supplied **A Legacy of Brilliance** PDF presents these six customer-facing assurances. Preserve their wording unless the business owner approves a change:

1. **Certified Brilliance** — “Authenticity in every diamond”
2. **Lifetime Value Assurance** — “Lifetime exchange & buyback”
3. **Effortless Returns** — “7-day return policy”
4. **Complete Transparency** — “Honesty in every detail”
5. **Timeless Luxury** — “Elegance beyond trends”
6. **Complimentary Delivery** — “Delivered with care”

**Important implementation note:** These are brand claims, not permission to invent operational policy details. Before publishing policy pages, checkout promises, or fine print, confirm eligibility, exclusions, geography, timelines, and actual fulfilment terms with the business.

### Brand tagline / editorial line

- “A Legacy of Brilliance”
- “Where Heritage Finds Its Horizon.”

## 3. Design direction

### Overall direction

- Premium, contemporary, refined, editorial, and jewellery-first.
- Take inspiration from the reference jewellery websites and layouts shared during design discussions, but adapt the execution to OHIRAA's own brand, copy, collections, and visual identity.
- Keep the visual hierarchy calm and intentional. Avoid clutter, generic ecommerce styling, excessive decorative effects, and template-like sections.
- Real jewellery/product imagery is essential. Do not leave collection, lookbook, or product sections as empty image placeholders in the finished experience.
- Use strong art direction and high-quality, correctly cropped product/lifestyle photography.
- The supplied Legacy PDF uses a black field with restrained warm-gold iconography for its six trust points. This is a useful approved brand reference for that trust section; it does not establish a mandatory global colour palette.

### Design work already discussed

- Homepage design and section-level refinement.
- A **Lookbook** page inspired by luxury jewellery lookbook presentation. The layout direction was liked, and the missing real jewellery / collection imagery was specifically called out as something to add.
- A **Special Collection** page, with reference-led structure adapted to OHIRAA's theme.
- A homepage **blog/editorial section** redesign based on a visual reference.
- Additional page redesigns based on screenshots supplied in earlier design conversations.
- A reference section was requested to be incorporated into a page design; use the actual approved Figma frames/screens as the final authority for exact layout.

### Responsive behaviour

**Proposed implementation requirement:** Every approved desktop design must have intentional tablet and mobile behaviour. Do not merely shrink the desktop canvas. Preserve the premium hierarchy, readable typography, usable navigation, and product image quality at every breakpoint.

### Product grid constraint

**Confirmed:** Desktop category/product listing grid must show **exactly 5 products per row**. Do not change this to 4 or 6 columns without explicit approval. Define sensible tablet/mobile column counts based on the approved responsive design.

## 4. Site map and product taxonomy

The supplied spreadsheet **“Ohiraa Category and Sub Category finalist by kriyal.xlsx”** is the current category/subcategory reference. Domain: `https://ohiraa.com`.

### Main navigation and categories

| Main category | URL |
|---|---|
| Rings | `/rings` |
| Necklaces | `/necklaces` |
| Bracelets | `/bracelets` |
| Earrings | `/earrings` |
| For Him | `/for-him` |

### Rings

| Subcategory | URL |
|---|---|
| Solitaire Rings | `/rings/solitaire-rings` |
| Eternity Bands | `/rings/eternity-bands` |
| Fashion Rings | `/rings/fashion-rings` |
| Toi Et Moi Rings | `/rings/toi-et-moi-rings` |
| Cocktail Rings | `/rings/cocktail-rings` |

### Necklaces

| Subcategory | URL |
|---|---|
| Tennis Necklaces | `/necklaces/tennis-necklaces` |
| Layered Necklaces | `/necklaces/layered-necklaces` |
| Solitaire Pendant Necklaces | `/necklaces/solitaire-pendant-necklaces` |
| Initial Pendant Necklaces | `/necklaces/initial-pendant-necklaces` |
| Statement Necklaces | `/necklaces/statement-necklaces` |
| Choker & Collar Necklaces | `/necklaces/choker-and-collar-necklaces` |
| Pearl Necklaces | `/necklaces/pearl-necklaces` |
| Mangalsutra | `/necklaces/mangalsutra` |

### Bracelets

| Subcategory | URL |
|---|---|
| Tennis Bracelets | `/bracelets/tennis-bracelets` |
| Cuff Bracelet / Bangles | `/bracelets/cuff-bracelet-bangles` |
| Chain Bracelets | `/bracelets/chain-bracelets` |
| Charm Bracelets | `/bracelets/charm-bracelets` |

### Earrings

These four subcategories are explicitly confirmed and must retain their names:

| Subcategory | URL |
|---|---|
| Stud Earrings | `/earrings/stud-earrings` |
| Hoops & Huggies Earrings | `/earrings/hoops-huggies-earrings` |
| Drop & Dangle Earrings | `/earrings/drop-dangle-earrings` |
| Cocktail & Statement Earrings | `/earrings/cocktail-statement-earrings` |

### For Him

| Subcategory | URL |
|---|---|
| Rings | `/for-him/rings` |
| Chains & Pendants | `/for-him/chains-pendants` |
| Bracelets | `/for-him/bracelets` |
| Watches | `/for-him/watches` |
| Brooches | `/for-him/brooches` |
| Cufflinks | `/for-him/cufflinks` |
| Shirt Studs & Pins | `/for-him/shirt-studs-pins` |

### Other known / expected pages

The following pages were included in the known site scope or discussed as website requirements. Their final design and exact routes should follow the approved Figma file:

- Homepage
- Category landing / collection listing pages
- Product detail page
- Lookbook
- Special Collection
- About Us
- Blog / Journal / editorial listing and article detail
- Contact
- Search
- Cart
- Checkout (only when commerce is enabled and payment/shipping rules are confirmed)
- Shipping, returns, privacy, terms, and other policy pages as required

**Open:** Confirm whether every listed page is in the first release, and confirm final route names for Lookbook, Special Collection, Journal, Search, Cart, and policy pages.

## 5. Key page experience requirements

The exact sections and order must be taken from the approved Figma designs. The following are functional/content expectations, not a substitute for those designs.

### Homepage

- Communicate OHIRAA's premium jewellery positioning immediately.
- Feature a strong hero visual and clear path into collections.
- Provide clear navigation to the five main categories.
- Showcase selected collections / products using real jewellery imagery.
- Include the approved brand story and trust/value propositions where they appear in the design.
- Include the redesigned editorial/blog section from the reference-led design work.
- Include clear routes to Lookbook and Special Collection if those are part of the approved navigation.
- Avoid unsupported claims, placeholder product content, and generic filler copy.

### Category and subcategory pages

- Use the category taxonomy in Section 4.
- Desktop grid: exactly five product cards per row.
- Product cards must use real product data and imagery.
- Make category context and subcategory navigation clear.
- Filtering, sorting, pagination or load-more behaviour are **Open** and should be implemented only according to the approved design/product decision.
- Empty, loading, and error states must be designed and handled.

### Product detail page

**Proposed baseline** (confirm against Figma and product data):
- Product image gallery with suitable zoom / alternate views.
- Product name, price, availability, and concise description.
- Clear material, diamond, metal, size, and variant information where available.
- Size/variant selection where applicable.
- Add-to-cart action when commerce is enabled.
- Delivery, returns, certification, and care information only when verified.
- Related products / complementary pieces if included in design.
- Accessible image alt text and clear validation/error feedback.

### Lookbook and Special Collection

- Editorial, image-led presentation consistent with luxury jewellery references.
- Use actual OHIRAA jewellery and collection imagery; imagery was explicitly identified as missing from an earlier lookbook design pass.
- Keep copy, typography, spacing, and image treatment consistent with the OHIRAA identity.
- Make collection/product destinations discoverable where intended.
- Do not fabricate collection names, products, or campaign photography.

### About Us

Use the approved three-part brand story:
1. The Journey Beyond Brilliance
2. Vision Beyond Boundaries
3. Driven By Purpose

Use the approved figures and copy in Section 2.

### Blog / Journal

- Use the redesigned editorial section direction discussed for the homepage.
- Provide article listing and article detail only if included in release scope.
- Do not invent article facts or publish lorem ipsum as real brand content.

## 6. Technical stack and architecture

The following stack direction was explicitly accepted in project discussions:

| Layer | Technology | Status |
|---|---|---|
| Frontend framework | **Next.js** | Confirmed direction |
| Routing / rendering | **Next.js App Router** | Accepted architecture |
| Language | **TypeScript** | Accepted architecture |
| Database | **Supabase Postgres** | Accepted architecture |
| Authentication | **Supabase Auth** | Accepted architecture / use where needed |
| File and image storage | **Supabase Storage** | Accepted architecture / use where needed |
| Hosting / deployment | **Vercel** | Confirmed direction |
| Domain | `ohiraa.com` | Owned / confirmed |

### Engineering principles

- Use the Next.js App Router and TypeScript consistently.
- Prefer server components by default; use client components only for interactivity or browser-only behaviour.
- Keep reusable UI, data access, validation, and business logic separated.
- Keep secrets and privileged Supabase operations server-side.
- Use environment variables for credentials; never commit secrets.
- Use Supabase Row Level Security (RLS) for tables exposed to client access.
- Validate all user input on the server as well as in the UI.
- Use typed database access and shared TypeScript domain types.
- Keep images optimized and responsive; use an image strategy compatible with the chosen storage/CDN configuration.
- Build accessible semantic UI with keyboard support and useful focus states.
- Include loading, empty, success, and error states.
- Use migrations / version-controlled schema changes rather than undocumented manual production edits.
- Keep development, preview, and production configuration separate.

### Suggested high-level code organization

Adapt to the actual repository rather than forcing a structure over existing code.

```text
src/
  app/
    (store)/
      page.tsx
      rings/
      necklaces/
      bracelets/
      earrings/
      for-him/
      products/
      lookbook/
      collections/
      journal/
    about/
    contact/
    search/
    cart/
    checkout/
    api/
  components/
    layout/
    navigation/
    home/
    product/
    collection/
    editorial/
    forms/
    ui/
  lib/
    supabase/
    validations/
    utils/
  services/
  types/
  config/
supabase/
  migrations/
  seed/
public/
  images/
```

This is an illustrative structure, not a requirement to move files if the repository already has an established convention.

### Supabase responsibilities

- Postgres: structured product, category, collection, inventory, content, and order data as appropriate.
- Auth: admin/staff access and customer accounts if those features are approved.
- Storage: product, campaign, editorial, and other uploaded media.
- RLS: restrict access by role and ownership.
- Migrations: schema evolution.
- **Open:** Confirm whether Supabase is also expected to handle orders, inventory, customer profiles, and CMS content, or whether any external commerce service will be used.

### Vercel responsibilities

- Deploy the Next.js application.
- Use Preview deployments for branches / pull requests and Production for the approved main branch.
- Configure environment variables separately for local, preview, and production.
- Connect the owned `ohiraa.com` domain after production configuration and DNS verification.
- **Open:** Confirm Git provider, branch strategy, and domain/DNS ownership access.

## 7. Commerce and international business context

The supplied **online bussiness.xlsx** is a business research/planning document. It contains platform comparisons, export-document checklists, shipping notes, target markets, and fee estimates. It is not a final technical architecture decision.

### Sales platform research recorded in the spreadsheet

| Platform | Spreadsheet's recorded positioning |
|---|---|
| Shopify | Recommended as a standalone international brand website in the research sheet |
| Wolf & Badger | Premium / curated marketplace candidate; application and approval required |
| Etsy | Suitable for distinctive, designer-made and original jewellery |
| Amazon Global Selling | Broad international reach; less ideal for luxury positioning |
| 1stDibs | High-end fine-jewellery audience; professional seller evaluation |
| Temu | Mass-market positioning; spreadsheet explicitly marks it **not recommended for OHIRAA** |
| Instagram + Pinterest | Luxury brand marketing / discovery channels |

**Architecture clarification:** Although Shopify is recommended in the business research spreadsheet, the website development direction discussed with the user is a custom **Next.js + Supabase + Vercel** build. Do not silently switch the codebase to Shopify. Whether Shopify or another commerce service will be integrated later is **Open**.

### International market priorities recorded

1. USA — premium lab-grown diamond positioning
2. UK — designer and everyday fine jewellery
3. UAE — luxury gifting and premium jewellery
4. Canada — online luxury jewellery
5. Australia — everyday and occasion jewellery
6. Europe — expand after tax and compliance review

These are planning priorities from the spreadsheet, not proof that shipping or selling is already enabled in those markets.

### Export / compliance checklist recorded

The spreadsheet lists:
- GST registration
- Import Export Code (IEC)
- LUT, subject to eligibility and conditions
- AD Code registration
- Export bank account
- Shipping Bill / courier export declaration
- Product invoice with value, weight, and product description
- Diamond documentation to establish lab-grown identity and specifications
- Insurance
- Applicable gold purity and product documentation
- International payment collection
- International insured shipping and customs arrangements
- Clear disclosure of CVD / lab-grown diamonds

This is a planning checklist, not legal or tax advice. Confirm current requirements with the relevant authorities, logistics provider, bank, and qualified accountant before enabling cross-border checkout.

### Shipping practices recorded

- Insured international shipping
- Secure packaging
- Tracking and delivery confirmation
- Signature on delivery
- Customs documentation
- Clear returns and refund policies

Carriers/providers mentioned in the spreadsheet:
- DHL Express
- FedEx
- Specialist precious-jewellery logistics providers

Do not promise a carrier, delivery timeline, insurance coverage, duties/taxes treatment, or free shipping until the operational arrangement is confirmed.

### Payment / marketplace fee research

The spreadsheet contains platform fee figures and illustrative cost calculations. Treat all such numbers as research snapshots that can change. Do not hardcode marketplace fee assumptions into the website or checkout. Current fees and seller eligibility must be verified directly before business use.

## 8. Product and content data model — implementation planning

The final schema depends on the actual product catalogue and commerce rules. The following is a **proposed starting point**, not an approved database schema.

Potential entities:
- `categories` — name, slug, parent category, display order, active state.
- `products` — name, slug, description, status, category, price/currency, SKU, featured flag, SEO fields.
- `product_images` — product, storage path, alt text, sort order, image role.
- `product_variants` — size, metal, finish, or other selectable attributes where applicable.
- `collections` — name, slug, description, imagery, status, sort order.
- `collection_products` — collection/product relationship and ordering.
- `inventory` — SKU/variant stock and availability if inventory tracking is required.
- `pages` / `articles` — editorial content if managed through Supabase.
- `customers` / `profiles` — only if customer accounts are approved.
- `carts`, `orders`, `order_items`, `payments`, `addresses`, `shipments` — only when a complete commerce flow and payment provider are selected.

Data principles:
- Use stable IDs and unique slugs.
- Store image files in object storage; store paths/metadata in Postgres.
- Keep prices numeric and currency explicit; do not assume all markets use INR.
- Do not store raw payment-card data.
- Record product material/diamond specifications only when supplied and verified.
- Keep category relationships aligned with the taxonomy in Section 4.
- Avoid seeding fake products or fake reviews into production.

## 9. Functional scope and user journeys

### Known / expected customer journeys

1. Discover OHIRAA from homepage or an editorial/collection entry point.
2. Browse a main category and its subcategories.
3. View product cards and open a product detail page.
4. Use search to find products if search is included in release.
5. Add a product to cart and proceed through checkout **only after** commerce, payment, tax, shipping, and returns decisions are confirmed.
6. Find brand information, contact details, and relevant policies.

### Features requiring product confirmation

- Customer registration / login
- Guest checkout
- Wishlist / favourites
- Product filters and sorting
- Product reviews and ratings
- Inventory reservation and stock alerts
- Coupons / gift cards
- Multiple currencies and localized pricing
- Tax and duties calculation
- Shipping-rate calculation and carrier integration
- Payment provider and payment methods
- Returns / exchange request workflow
- Admin dashboard / product management
- Order tracking
- Email / SMS notifications
- Analytics, pixels, and marketing integrations

Do not present any of these as already approved or implemented.

## 10. SEO, performance, accessibility, and quality

These are **proposed engineering acceptance requirements** for the build:

### SEO
- Use clean, stable, human-readable URLs.
- Provide unique page titles and meta descriptions.
- Use canonical URLs where needed.
- Add appropriate product/category/article structured data only when the data is accurate.
- Generate sitemap and robots configuration.
- Use descriptive image alt text.
- Avoid duplicate indexable category/filter URL variants.

### Performance
- Optimize image dimensions, formats, and delivery.
- Avoid shipping large client-side bundles unnecessarily.
- Use server rendering / static generation where appropriate for public catalogue and editorial content.
- Add caching and revalidation intentionally.
- Monitor Core Web Vitals on real devices.

### Accessibility
- Semantic headings and landmarks.
- Keyboard-accessible navigation, menus, dialogs, and forms.
- Visible focus indicators.
- Sufficient contrast.
- Accessible labels and validation messages.
- Respect reduced-motion preferences.

### Quality and security
- TypeScript checks and linting.
- Unit tests for important logic and validation.
- Integration tests for database-backed flows.
- End-to-end tests for critical customer journeys.
- RLS and authorization tests.
- No secrets in source control or client bundles.
- Safe error handling; do not expose internal stack traces or privileged data.
- Test mobile, tablet, and desktop layouts.

## 11. Development workflow

Follow this sequence unless the user explicitly changes the priority.

### Phase 0 — Repository and design audit

1. Inspect the existing repository before changing it.
2. Identify package manager, current Next.js version, app structure, styling system, existing components, and installed dependencies.
3. Inspect the Figma file and identify approved pages, shared components, typography, colour tokens, spacing, and image assets.
4. Compare each approved design with existing code and list gaps.
5. Do not overwrite working code or replace the existing design system without a reason.

**Deliverable:** short implementation plan and page/component inventory.

### Phase 1 — Foundation

1. Establish or verify Next.js App Router + TypeScript.
2. Configure styling and shared design tokens to match approved Figma.
3. Configure Supabase clients safely for server and browser contexts.
4. Add environment variable validation and `.env.example` (never real credentials).
5. Set up shared layout, header, navigation, footer, and reusable UI primitives.
6. Add lint/typecheck/test scripts and baseline quality gates.

**Deliverable:** stable app foundation that runs locally and deploys to a Vercel preview.

### Phase 2 — Shared shell and core pages

Implement approved page designs in priority order:
1. Global header, navigation, footer, and responsive shell.
2. Homepage.
3. Main category and subcategory pages.
4. Product detail page.
5. Lookbook and Special Collection.
6. About Us and Contact.
7. Journal/blog and article pages if in first-release scope.
8. Search, cart, checkout, and policies as approved.

Use actual approved Figma layouts and assets. Build reusable components for repeated patterns.

### Phase 3 — Data and Supabase

1. Confirm product/category/content fields with the business.
2. Design normalized schema and migration files.
3. Add seed data only for approved catalogue data or clearly marked local fixtures.
4. Implement typed server-side data access.
5. Configure Storage buckets and access rules.
6. Configure RLS and test access boundaries.
7. Connect UI to real data and implement loading/empty/error states.

### Phase 4 — Commerce (only after decisions)

1. Confirm legal business details, supported markets, currencies, tax/duties rules, shipping providers, return policy, and payment provider.
2. Decide whether commerce is custom-built or integrated with an external commerce backend.
3. Implement cart and checkout with server-side price validation.
4. Create orders only after trusted payment confirmation.
5. Add fulfilment, shipment tracking, refunds, and notifications as agreed.
6. Test payment success, failure, cancellation, duplicate callbacks, and security.

Never trust client-submitted prices or payment status.

### Phase 5 — QA and launch

1. Test all routes and navigation.
2. Verify desktop product grid is exactly five columns.
3. Test responsive layouts and real product images.
4. Test forms, search, product variants, and any approved commerce flows.
5. Test RLS, authorization, and environment configuration.
6. Check SEO metadata, sitemap, robots, and structured data.
7. Run production build, lint, typecheck, and tests.
8. Deploy to Vercel Preview for review.
9. Fix issues and obtain approval.
10. Connect `ohiraa.com`, verify DNS/SSL, and deploy production.
11. Monitor logs, performance, analytics, and order flows after launch.

## 12. Git and environment workflow

**Proposed baseline:**
- Local development: `.env.local`
- Preview deployment: Vercel Preview environment variables
- Production: Vercel Production environment variables
- Commit `.env.example` with variable names and safe placeholders only.
- Never commit `.env.local`, service-role keys, database passwords, payment secrets, or private certificates.
- Use feature branches and pull requests if the repository workflow supports them.
- Use Supabase migrations for schema changes.
- Keep preview and production databases/storage separated where practical.

Potential environment variables (names depend on implementation):
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or publishable key as applicable to the Supabase project)
- `SUPABASE_SERVICE_ROLE_KEY` (server only; only if required)
- Payment provider secrets (only after provider selection)
- Email provider credentials (only after provider selection)
- Site URL / canonical URL configuration

## 13. Content and asset rules

- Use OHIRAA-approved brand copy from source documents.
- Use actual jewellery photography and approved campaign imagery.
- Keep image filenames, alt text, and storage paths organized.
- Do not use competitor logos or copy.
- Do not leave placeholder text, stock jewellery imagery, or fake product data in production.
- Do not invent product specifications, diamond grades, certification bodies, metal purity, warranties, or policy conditions.
- Make sure imagery has the required rights and permissions.
- Keep desktop/mobile crops intentional and consistent with the Figma design.

## 14. Confirmed decisions vs. open questions

### Confirmed / documented

- Brand: OHIRAA, premium contemporary diamond / fine jewellery.
- Domain `ohiraa.com` is owned.
- Figma is the design stage; approved designs will be implemented.
- Technology direction: Next.js App Router, TypeScript, Supabase Postgres/Auth/Storage, Vercel.
- Desktop category/product grid: exactly five products per row.
- Five main categories: Rings, Necklaces, Bracelets, Earrings, For Him.
- The four Earrings subcategory names and taxonomy/URLs listed above.
- About Us story and brand figures from the supplied PDF.
- Six trust/value points from the supplied Legacy PDF.
- Lookbook, Special Collection, and homepage editorial/blog design work has been discussed.
- Real jewellery imagery is required for collection/lookbook presentation.

### Open — confirm before implementation or public launch

1. Which Figma pages/frames are final and approved?
2. What is the exact final brand colour palette and typography? Use Figma as authority.
3. What are the final route names for Lookbook, Special Collection, Journal, Cart, Search, and policy pages?
4. Which pages are included in the first release?
5. Is the site catalogue-only at first, or will customers be able to purchase immediately?
6. Is commerce custom-built on Supabase or integrated with Shopify / another platform?
7. Which payment provider(s), currencies, and countries are supported at launch?
8. What are the actual shipping rates, delivery estimates, insurance terms, customs/duties handling, and carrier contracts?
9. What are the exact terms and eligibility rules for lifetime exchange/buyback, 7-day returns, certification, and complimentary delivery?
10. What product fields and variants exist in the real catalogue?
11. Who manages products, inventory, collections, editorial content, and orders? Is an admin CMS/dashboard required?
12. Are customer accounts, wishlist, reviews, coupons, and order tracking in scope?
13. Which email/SMS, analytics, marketing, and customer support integrations are required?
14. What are the repository URL, Git provider, current code status, and deployment access details?

## 15. Instructions for AI coding agents working in this repository

Before making changes:

1. Read this `workflow.md` and the repository's `README.md`.
2. Inspect the existing codebase and current branch before editing.
3. Treat **Confirmed / documented** items as constraints.
4. Treat **Proposed** items as implementation guidance, not as approved business decisions.
5. Do not guess answers to items in the Open section. Ask only when the missing decision blocks implementation; otherwise isolate the work behind a clearly documented assumption.
6. Follow the approved Figma design for layout, typography, spacing, responsive behaviour, and imagery.
7. Preserve the exact five-column desktop product grid.
8. Use the supplied category taxonomy and slugs unless the owner approves a change.
9. Use Next.js App Router + TypeScript, Supabase, and Vercel; do not switch to Shopify merely because Shopify appears in the business research spreadsheet.
10. Build reusable, accessible, responsive components; avoid unnecessary dependencies.
11. Keep credentials server-side and enforce Supabase RLS.
12. Never invent products, prices, certifications, policies, shipping promises, or legal claims.
13. Implement in small, testable phases. After each phase, run relevant lint, typecheck, tests, and production build checks.
14. Update this document when decisions change, and record material decisions in a short changelog.

---

## 16. Source files used

1. **ABOUT US.pdf** — brand story, experience, vision, mission, and positioning.
2. **A Legacy of Brilliance ..pdf** — brand promise / six trust points and their supporting lines.
3. **Ohiraa Category and Sub Category finalist by kriyal.xlsx** — domain, main categories, subcategories, and URL slugs.
4. **online bussiness.xlsx** — platform research, international markets, export-document planning, shipping practices, and fee research.
5. Prior OHIRAA project discussions — Figma-first design workflow, page/design direction, five-column desktop grid, and accepted development stack.

## Changelog

- **2026-12-15:** Initial consolidated workflow and project specification created from currently available OHIRAA files and prior project discussions.
