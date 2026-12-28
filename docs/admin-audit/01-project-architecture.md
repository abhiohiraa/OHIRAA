# Project architecture

## Scope
Local source inspection only. No application, database or deployment changes. Existing uncommitted changes were preserved. Live deployment and database state were not verified.

## Architecture
- **Implemented** — Next.js App Router in `src/app`, React 19 and TypeScript. `package.json` declares Next ^16.5.1. `src/app/layout.tsx` loads global styles and wraps routes in CartProvider.
- **Implemented** — Dynamic catalog routes `src/app/[slug]/page.tsx`, `[slug]/[subcategory]/page.tsx`, and `products/[slug]/page.tsx`. Dedicated editorial and account routes coexist with catch-all routing.
- **Implemented** — Server route components render pages and metadata. Client components provide filters, carousels and cart interactions. `src/lib` contains local catalog, routing, content and formatting definitions.
- **Partially implemented** — Supabase SDK dependencies and adapters live under `src/lib/supabase`. Account data access is under `src/lib/account`. Live connectivity is unverified.
- **Implemented** — Cart context and browser storage in `src/components/cart-context.tsx`; wishlist browser storage in `collection-wishlist-button.tsx` and `saved-items-page.tsx`.
- **Implemented** — Local media under `public/assets`, rendered through Next Image and component-specific media elements. Remote storage management is unverified.
- **Implemented** — Shared UI in `src/components`, including chrome, listing, product card, checkout and editorial components. Global CSS and scoped modules coexist.
- **Implemented** — `next.config.ts` contains permanent collection redirects. `package.json` exposes dev, build, start and lint. Vercel deployment state is **Unable to verify**.
- **Not implemented** — No dedicated admin route was found in `src/app`. No general commerce API route directory was found. The auth callback route exists at `src/app/auth/callback/route.ts`.

## Reuse
Use storefront data shapes as migration inputs, and use existing tokens and interaction conventions for a separate admin shell. Keep storefront routing and editorial shells intact.
