import { NextResponse, type NextRequest } from "next/server";
import {
  HEADER_ADMIN_SURFACE,
  SURFACE_ADMIN_SUBDOMAIN,
  SURFACE_STOREFRONT,
  buildAdminSubdomainUrl,
  hasDedicatedAdminSubdomain,
  isAdminHostname,
  isLocalHostname,
  normalizeHostname,
  resolveAdminSubdomainRedirect,
  resolveAdminSubdomainRewrite,
} from "@/lib/admin/domain";
import { applySupabaseCookies, refreshSupabaseSession } from "@/lib/supabase/proxy";

function applyAdminSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "same-origin");
  return response;
}

function buildRequestHeaders(request: NextRequest, surface: string): Headers {
  const nextHeaders = new Headers(request.headers);
  nextHeaders.set(HEADER_ADMIN_SURFACE, surface);
  return nextHeaders;
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const host = normalizeHostname(
    request.headers.get("x-forwarded-host") ?? request.headers.get("host"),
  );

  // Refresh any active Supabase session cookie first so rewrites & redirects keep it intact.
  const refreshedCookies = await refreshSupabaseSession(request);

  // ---------------------------------------------------------------------------
  // A. Dedicated Admin Subdomain (admin.ohiraa.com / admin.localhost:3000)
  // ---------------------------------------------------------------------------
  if (isAdminHostname(host)) {
    const reqHeaders = buildRequestHeaders(request, SURFACE_ADMIN_SUBDOMAIN);

    // Allow robots.txt, auth callbacks, and admin API endpoints straight through.
    if (
      pathname === "/robots.txt" ||
      pathname.startsWith("/api/admin") ||
      pathname.startsWith("/auth/")
    ) {
      const response = NextResponse.next({ request: { headers: reqHeaders } });
      return applyAdminSecurityHeaders(applySupabaseCookies(response, refreshedCookies));
    }

    // Prevent non-admin API endpoints from being exposed on the admin host.
    if (pathname.startsWith("/api/")) {
      const response = NextResponse.json({ error: "Not found." }, { status: 404 });
      return applyAdminSecurityHeaders(applySupabaseCookies(response, refreshedCookies));
    }

    // Canonicalize legacy /admin/* paths on the subdomain (e.g. /admin/products -> /products).
    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      const cleanPath = resolveAdminSubdomainRedirect(pathname) ?? "/";
      const redirectUrl = new URL(`${cleanPath}${search}`, request.url);
      const response = NextResponse.redirect(redirectUrl, 308);
      return applyAdminSecurityHeaders(applySupabaseCookies(response, refreshedCookies));
    }

    // Keep /blog and /blogs consistent: rewrite /blogs -> /admin/blog internally.
    const internalPath = resolveAdminSubdomainRewrite(pathname);
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = internalPath;

    const response = NextResponse.rewrite(rewriteUrl, { request: { headers: reqHeaders } });
    return applyAdminSecurityHeaders(applySupabaseCookies(response, refreshedCookies));
  }

  // ---------------------------------------------------------------------------
  // B. Storefront Host (ohiraa.com / www.ohiraa.com / localhost:3000)
  // ---------------------------------------------------------------------------
  const reqHeaders = buildRequestHeaders(request, SURFACE_STOREFRONT);

  // Support /admin/blogs alias alongside /admin/blog.
  if (pathname === "/admin/blogs" || pathname.startsWith("/admin/blogs/")) {
    const targetPath = pathname.replace(/^\/admin\/blogs/, "/admin/blog");
    const redirectUrl = new URL(`${targetPath}${search}`, request.url);
    const response = NextResponse.redirect(redirectUrl, 308);
    return applyAdminSecurityHeaders(applySupabaseCookies(response, refreshedCookies));
  }

  // In production when a dedicated admin subdomain is configured, redirect ohiraa.com/admin/*
  // to admin.ohiraa.com/* so the storefront never serves the admin UI.
  // Local dev (localhost:3000/admin) continues working directly with zero redirect.
  if (
    !isLocalHostname(host) &&
    hasDedicatedAdminSubdomain() &&
    (pathname === "/admin" || pathname.startsWith("/admin/"))
  ) {
    const targetUrl = new URL(buildAdminSubdomainUrl(pathname, search));
    const response = NextResponse.redirect(targetUrl, 308);
    return applyAdminSecurityHeaders(applySupabaseCookies(response, refreshedCookies));
  }

  const response = NextResponse.next({ request: { headers: reqHeaders } });
  applySupabaseCookies(response, refreshedCookies);

  if (pathname === "/admin" || pathname.startsWith("/admin/") || pathname.startsWith("/api/admin")) {
    return applyAdminSecurityHeaders(response);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|woff2|ico|mp4|webm|mov)$).*)",
  ],
};
