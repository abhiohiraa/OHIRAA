# Website content audit

| Area | Status | Source and management |
| --- | --- | --- |
| Homepage and hero | Implemented | `src/app/page.tsx` composes sections; `src/components/home-interactions.tsx` holds carousel behavior and copy. Hardcoded. |
| Promotions and welcome offer | Partially implemented | `src/components/welcome-offer-modal.tsx` provides local offer UI; submission is not connected. Hardcoded. |
| Navigation and footer | Implemented | `src/components/chrome.tsx` contains shared menus, links, announcements and footer. Hardcoded; newsletter is not connected. |
| Home sections | Implemented | `src/components/home-sections.tsx` contains categories, founder, benefits, collections, appointment, FAQ and journal sections. Hardcoded. |
| About | Implemented | `src/app/about-us/page.tsx`, `src/components/about-*.tsx` and page CSS provide editorial copy and imagery. Hardcoded. |
| Lookbook | Implemented | `src/app/lookbook` and `src/lib/lookbook-collections.ts` provide Bloom, Amore and Grace. Local data and bespoke layouts. |
| Blogs and writers | Implemented | `src/app/journal`, `src/lib/journal-articles.ts` and `journal-writers.ts` use local data. |
| Category and product content | Implemented | `src/lib/collection-catalogs.ts` and listing components supply local records and imagery. |
| Policies and terms | Partially implemented | `src/app/policies/page.tsx` renders `src/lib/policies.ts`. Policy tables are declared in the local migration, but live use is unverified. |
| Contact | Partially implemented | `src/app/contact/page.tsx` and `src/components/contact-appointment.tsx` provide a form that opens an email draft. |
| Images and videos | Partially implemented | Assets are locally managed in `public/assets`. No general media library interface was found. |

## Proposed management
Expose hero slides, announcements, section visibility and ordering, navigation, footer, brand pages, journal drafts, lookbook content, policy versions and contact details. Preserve bespoke layouts and image crops. Use media references with alt text and dimensions. Storefront integration and publishing remain future work.
