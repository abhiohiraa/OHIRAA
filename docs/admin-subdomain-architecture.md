# OHIRAA — Admin Subdomain Architecture & Production Setup

The storefront and admin panel live in the **same Next.js 16 project** and share the **same Supabase database, Storage buckets, and server-side cache invalidation**.

---

## 1. Architecture Overview

| Environment | Storefront URL | Admin URL | Routing Mode |
| --- | --- | --- | --- |
| Local dev (default) | `http://localhost:3000/` | `http://localhost:3000/admin` | Path prefix (`/admin/*`) |
| Local dev (subdomain test) | `http://localhost:3000/` | `http://admin.localhost:3000/` | Hostname rewrite |
| Production | `https://ohiraa.com/` | `https://admin.ohiraa.com/` | Hostname rewrite |

### How `admin.ohiraa.com` Routes Internally

Handled by [src/proxy.ts](../src/proxy.ts) + [src/lib/admin/domain.ts](../src/lib/admin/domain.ts):

| External URL (`admin.ohiraa.com`) | Internal Next.js Route | Notes |
| --- | --- | --- |
| `/` | `/admin` | Admin dashboard |
| `/login` | `/admin/login` | Staff sign-in |
| `/products` | `/admin/products` | Product management (+ `/products/new`, `/products/[id]`) |
| `/orders` | `/admin/orders` | Order management (+ `/orders/[id]`) |
| `/blogs` (and `/blog`) | `/admin/blog` | Blog management |
| `/settings` | `/admin/settings` | Admin settings |
| `/stories` | `/admin/stories` | Stories & Watch & Buy reels (+ `/stories/reels/new`) |
| `/<module>` | `/admin/<module>` | All other admin modules (`inventory`, `customers`, `categories`, `collections`, `attributes`, `filters`, `media`, etc.) |
| `/api/admin/*` | `/api/admin/*` | Protected admin APIs (RBAC fail-closed) |
| `/auth/*` | `/auth/*` | Auth callback routes |
| `/admin/*` on subdomain | `308` → `/*` | Keeps subdomain URLs clean |
| `/api/*` (non-admin) on subdomain | `404` JSON | Prevents non-admin APIs on admin host |

When `NEXT_PUBLIC_ADMIN_URL` / `ADMIN_HOSTNAME` points to a dedicated non-local domain (e.g. `https://admin.ohiraa.com`), requests to `ohiraa.com/admin/*` automatically `308`-redirect to `https://admin.ohiraa.com/*`. On `localhost:3000`, `/admin/*` continues working directly without any redirect.

---

## 2. Environment Variables

Configure these in `.env.local` locally and in **Vercel → Project Settings → Environment Variables** for production:

```env
# Local development defaults (optional locally)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_ADMIN_URL=http://localhost:3000/admin

# Production values (set in Vercel when connecting domains)
NEXT_PUBLIC_SITE_URL=https://ohiraa.com
NEXT_PUBLIC_ADMIN_URL=https://admin.ohiraa.com
ADMIN_HOSTNAME=admin.ohiraa.com

# Shared Supabase project (never commit secrets)
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
SUPABASE_SERVICE_ROLE_KEY=<optional-server-only-key>
```

> Do not prefix `SUPABASE_SERVICE_ROLE_KEY` with `NEXT_PUBLIC_`.

---

## 3. Authentication, RBAC & Server-Side Authorization

Implemented in [src/lib/admin/auth.ts](../src/lib/admin/auth.ts):

- **Shared Supabase Auth + `public.admin_users`:** Every admin workspace render (`src/app/admin/(workspace)/layout.tsx`) and every `/api/admin/*` endpoint verifies:
  1. Supabase configured (`503` if missing)
  2. `public.admin_users` schema migrated (`503` if missing)
  3. Authenticated Supabase user (`401` on APIs / redirect to login on pages)
  4. Active `public.admin_users` membership (`is_active = true`, `403` / `?error=forbidden` for customers or deactivated users)
  5. Role-based permission check (`owner`, `manager`, `editor`)

### Role Permissions Matrix

| Role | Capabilities |
| --- | --- |
| `owner` | Full access including `settings`, `staff`, deletes, stories settings, catalog, products, orders, blog, media |
| `manager` | Dashboard, orders, products (incl. delete), inventory, customers, discounts, catalog, content, stories (incl. settings), blog, media, SEO, analytics, reports, activity |
| `editor` | Dashboard, products (read/create/edit), catalog, content, stories (content only), blog, media, SEO |
| Customer / non-admin | **Blocked everywhere** (`403` on all `/api/admin/*`, redirected with `?error=forbidden` on admin pages, signed out on `/api/admin/auth` POST) |

### Local Dev Setup Preview Behavior
- In **production**, **Vercel preview deployments**, or on the **admin subdomain**, unauthenticated or unmigrated access always **fails closed** to the login page.
- Only on `NODE_ENV=development` at `localhost` / `127.0.0.1` **before** SQL migrations exist (`admin_users` table missing), the workspace shell renders in `setup-preview` mode so setup UI remains accessible. All `/api/admin/*` routes still strictly fail closed with `401`/`403`/`503`.
- Authenticated **customers** are blocked in **both** development and production.

---

## 4. Security Headers & SEO Isolation

- `src/proxy.ts` sets on all admin subdomain responses and `/admin/*` / `/api/admin/*` responses:
  - `X-Robots-Tag: noindex, nofollow, noarchive`
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: same-origin`
- [src/app/robots.ts](../src/app/robots.ts) serves `Disallow: /` on `admin.ohiraa.com` and disallows `/admin`, `/api/`, `/account/`, `/checkout`, `/cart` on `ohiraa.com`.

---

## 5. Connecting Production Domains Later (Vercel + DNS + Supabase)

No DNS changes are required during local development. When ready for launch:

1. **Run Supabase SQL Migrations** (in order) in **Supabase Dashboard → SQL Editor**:
   - `supabase/migrations/20261225000000_create_dynamic_filter_system.sql`
   - `supabase/migrations/20261225111500_create_customer_account_system.sql`
   - `supabase/migrations/20261225125500_create_policy_management_system.sql`
   - `supabase/migrations/20261228110000_create_product_management_system.sql`
   - `supabase/migrations/20261228203000_create_stories_and_reels.sql`

2. **Create First Owner Admin Account** in Supabase SQL Editor (after creating the Auth user in **Authentication → Users**):
   ```sql
   insert into public.admin_users (user_id, email, role, is_active)
   values ('<AUTH_USER_UUID>', 'owner@ohiraa.com', 'owner', true)
   on conflict (user_id) do update
   set role = 'owner', is_active = true;
   ```

3. **Add Custom Domains in Vercel** (**Project Settings → Domains**):
   - `ohiraa.com` (primary storefront)
   - `www.ohiraa.com` (redirect to `ohiraa.com`)
   - `admin.ohiraa.com` (assigned to the **same** Vercel project)
   - Vercel provisions and auto-renews HTTPS certificates automatically for all three domains.

4. **Configure DNS Records** at your domain registrar:
   - `ohiraa.com` → `A` record `76.76.21.21` *(verify exact value shown by Vercel)*
   - `www` → `CNAME` record `cname.vercel-dns.com.` *(verify exact value shown by Vercel)*
   - `admin` → `CNAME` record `cname.vercel-dns.com.` *(verify exact value shown by Vercel)*

5. **Set Vercel Production Environment Variables:**
   - `NEXT_PUBLIC_SITE_URL=https://ohiraa.com`
   - `NEXT_PUBLIC_ADMIN_URL=https://admin.ohiraa.com`
   - `ADMIN_HOSTNAME=admin.ohiraa.com`
   - `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

6. **Configure Supabase Auth URLs** (**Authentication → URL Configuration**):
   - **Site URL:** `https://ohiraa.com`
   - **Additional Redirect URLs:**
     - `https://ohiraa.com/**`
     - `https://admin.ohiraa.com/**`
     - `http://localhost:3000/**`
     - `http://admin.localhost:3000/**`

7. **Redeploy on Vercel** so build-time `NEXT_PUBLIC_*` environment variables take effect.

8. **Post-launch Verification Checklist:**
   - `https://ohiraa.com/` renders storefront; `https://ohiraa.com/admin` redirects `308` to `https://admin.ohiraa.com/`.
   - `https://admin.ohiraa.com/` redirects unauthenticated visitors to `/login`.
   - Signing in with a customer account returns `403` and cannot access `/products`, `/orders`, `/blogs`, `/settings`, or any `/api/admin/*` route.
   - Signing in with an `owner` account loads `/` (dashboard), `/products`, `/orders`, `/blogs`, `/settings`, `/stories`.
   - Publishing a product or reel from `admin.ohiraa.com` updates the shared Supabase database and appears on `ohiraa.com` via `revalidatePath`.
   - `https://admin.ohiraa.com/robots.txt` returns `Disallow: /` and HTTP headers include `X-Robots-Tag: noindex, nofollow, noarchive`.

---

## 6. Optional Local Subdomain Testing

Without modifying DNS or `/etc/hosts`, modern Chromium/Edge/Chrome resolve `*.localhost` to `127.0.0.1` automatically:

- Storefront: `http://localhost:3000/`
- Local path-prefix admin: `http://localhost:3000/admin`
- Local subdomain admin simulation: `http://admin.localhost:3000/` (serves `/`, `/products`, `/orders`, `/blogs`, `/settings`, `/login`)
