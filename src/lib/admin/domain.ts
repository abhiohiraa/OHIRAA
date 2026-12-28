/**
 * OHIRAA Storefront & Admin Subdomain Architecture Helpers
 *
 * Local development (default):
 *   Storefront: http://localhost:3000/
 *   Admin:      http://localhost:3000/admin
 *
 * Optional local subdomain testing:
 *   Storefront: http://localhost:3000/
 *   Admin:      http://admin.localhost:3000/
 *
 * Production (future Vercel custom domains):
 *   Storefront: https://ohiraa.com/
 *   Admin:      https://admin.ohiraa.com/
 */

export const HEADER_ADMIN_SURFACE = "x-ohiraa-surface";
export const SURFACE_ADMIN_SUBDOMAIN = "admin-subdomain";
export const SURFACE_STOREFRONT = "storefront";

export function normalizeHostname(raw: string | null | undefined): string {
  if (!raw) return "";
  // x-forwarded-host may contain a comma-separated list; take the first entry.
  const first = raw.split(",")[0]?.trim().toLowerCase() ?? "";
  // Strip IPv6 brackets and trailing port (e.g. "admin.localhost:3000" -> "admin.localhost")
  if (first.startsWith("[")) {
    const end = first.indexOf("]");
    return end === -1 ? first : first.slice(0, end + 1);
  }
  return first.replace(/:\d+$/, "");
}

function safeParseUrl(raw: string | undefined): URL | null {
  if (!raw?.trim()) return null;
  try {
    return new URL(raw.trim());
  } catch {
    return null;
  }
}

export function getStorefrontUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  return process.env.NODE_ENV === "production"
    ? "https://ohiraa.com"
    : "http://localhost:3000";
}

export function getAdminUrl(): string {
  const configured = process.env.NEXT_PUBLIC_ADMIN_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  return process.env.NODE_ENV === "production"
    ? "https://admin.ohiraa.com"
    : "http://localhost:3000/admin";
}

export function getConfiguredStorefrontHostname(): string {
  const explicit = normalizeHostname(process.env.STOREFRONT_HOSTNAME);
  if (explicit) return explicit;
  const parsed = safeParseUrl(process.env.NEXT_PUBLIC_SITE_URL);
  return parsed ? normalizeHostname(parsed.host) : "";
}

export function getConfiguredAdminHostname(): string {
  const explicit = normalizeHostname(process.env.ADMIN_HOSTNAME);
  if (explicit) return explicit;
  const adminUrl = safeParseUrl(process.env.NEXT_PUBLIC_ADMIN_URL);
  if (!adminUrl) return "";
  const adminHost = normalizeHostname(adminUrl.host);
  const siteHost = getConfiguredStorefrontHostname();
  // Only treat as dedicated admin hostname if distinct from storefront host
  if (siteHost && adminHost === siteHost) return "";
  if (adminUrl.pathname.replace(/\/+$/, "") === "/admin" && isLocalHostname(adminHost)) {
    return "";
  }
  return adminHost;
}

export function isLocalHostname(rawHost: string | null | undefined): boolean {
  const host = normalizeHostname(rawHost);
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "[::1]" ||
    host.endsWith(".localhost")
  );
}

/**
 * Returns true when the incoming request targets the dedicated admin subdomain
 * (e.g. `admin.ohiraa.com`, `admin.localhost:3000`, or configured `ADMIN_HOSTNAME`).
 */
export function isAdminHostname(rawHost: string | null | undefined): boolean {
  const host = normalizeHostname(rawHost);
  if (!host) return false;
  const configured = getConfiguredAdminHostname();
  if (configured && host === configured) return true;
  if (host === "admin.ohiraa.com" || host === "admin.localhost") return true;
  if (host.startsWith("admin.") && host.endsWith(".ohiraa.com")) return true;
  return false;
}

/**
 * True when NEXT_PUBLIC_ADMIN_URL / ADMIN_HOSTNAME points to a dedicated subdomain
 * distinct from the storefront host (used to redirect prod ohiraa.com/admin -> admin.ohiraa.com).
 */
export function hasDedicatedAdminSubdomain(): boolean {
  const host = getConfiguredAdminHostname();
  return Boolean(host) && !isLocalHostname(host);
}

/**
 * Maps an internal `/admin/...` route to the external URL path for the active surface.
 * - On `localhost:3000` (path-prefix mode): keeps `/admin/...`
 * - On `admin.ohiraa.com` (subdomain mode): strips `/admin`, maps `/admin/blog` -> `/blogs`
 */
export function toAdminHref(adminPath: string, isSubdomain: boolean): string {
  const normalized = adminPath.startsWith("/") ? adminPath : `/${adminPath}`;
  if (!isSubdomain) return normalized;

  if (normalized === "/admin" || normalized === "/admin/") return "/";
  if (normalized === "/admin/blog") return "/blogs";
  if (normalized.startsWith("/admin/blog/")) {
    return `/blogs/${normalized.slice("/admin/blog/".length)}`;
  }
  if (normalized.startsWith("/admin/")) {
    return normalized.slice("/admin".length) || "/";
  }
  return normalized;
}

/**
 * Normalizes a pathname coming from the admin subdomain into its internal `/admin/...` target.
 * Examples on `admin.ohiraa.com`:
 *   `/`             -> `/admin`
 *   `/products`     -> `/admin/products`
 *   `/orders`       -> `/admin/orders`
 *   `/blogs`        -> `/admin/blog`
 *   `/blogs/new`    -> `/admin/blog/new`
 *   `/settings`     -> `/admin/settings`
 *   `/login`        -> `/admin/login`
 */
export function resolveAdminSubdomainRewrite(pathname: string): string {
  const clean = pathname === "" ? "/" : pathname;
  if (clean === "/") return "/admin";
  if (clean === "/blogs") return "/admin/blog";
  if (clean.startsWith("/blogs/")) return `/admin/blog/${clean.slice("/blogs/".length)}`;
  if (clean.startsWith("/admin/") || clean === "/admin") return clean;
  return `/admin${clean}`;
}

/**
 * Converts a pathname under `/admin` into its canonical clean path on the admin subdomain.
 * Returns null if no redirect is needed.
 */
export function resolveAdminSubdomainRedirect(pathname: string): string | null {
  if (pathname === "/admin" || pathname === "/admin/") return "/";
  if (pathname === "/admin/blogs") return "/blogs";
  if (pathname.startsWith("/admin/blogs/")) return `/blogs/${pathname.slice("/admin/blogs/".length)}`;
  if (pathname === "/admin/blog") return "/blogs";
  if (pathname.startsWith("/admin/blog/")) return `/blogs/${pathname.slice("/admin/blog/".length)}`;
  if (pathname.startsWith("/admin/")) return pathname.slice("/admin".length) || "/";
  return null;
}

/**
 * Builds an absolute redirect URL to the dedicated admin subdomain for a storefront `/admin` path.
 */
export function buildAdminSubdomainUrl(pathname: string, search = ""): string {
  const base = getAdminUrl();
  const baseParsed = safeParseUrl(base);
  const origin = baseParsed ? baseParsed.origin : "https://admin.ohiraa.com";
  const mappedPath = resolveAdminSubdomainRedirect(pathname) ?? "/";
  return `${origin}${mappedPath}${search}`;
}
