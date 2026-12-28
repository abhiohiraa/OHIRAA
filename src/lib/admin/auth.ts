import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  HEADER_ADMIN_SURFACE,
  SURFACE_ADMIN_SUBDOMAIN,
  isAdminHostname,
  isLocalHostname,
  toAdminHref,
} from "./domain";

export type AdminRole = "owner" | "manager" | "editor";

export type AdminPermission =
  | "dashboard"
  | "orders"
  | "products:read"
  | "products:write"
  | "products:delete"
  | "inventory"
  | "customers"
  | "discounts"
  | "catalog"
  | "content"
  | "stories"
  | "stories:settings"
  | "blog"
  | "media:read"
  | "media:write"
  | "seo"
  | "redirects"
  | "reports"
  | "analytics"
  | "settings"
  | "staff"
  | "activity";

const ROLE_PERMISSIONS: Record<AdminRole, ReadonlySet<AdminPermission>> = {
  owner: new Set<AdminPermission>([
    "dashboard",
    "orders",
    "products:read",
    "products:write",
    "products:delete",
    "inventory",
    "customers",
    "discounts",
    "catalog",
    "content",
    "stories",
    "stories:settings",
    "blog",
    "media:read",
    "media:write",
    "seo",
    "redirects",
    "reports",
    "analytics",
    "settings",
    "staff",
    "activity",
  ]),
  manager: new Set<AdminPermission>([
    "dashboard",
    "orders",
    "products:read",
    "products:write",
    "products:delete",
    "inventory",
    "customers",
    "discounts",
    "catalog",
    "content",
    "stories",
    "stories:settings",
    "blog",
    "media:read",
    "media:write",
    "seo",
    "redirects",
    "reports",
    "analytics",
    "activity",
  ]),
  editor: new Set<AdminPermission>([
    "dashboard",
    "products:read",
    "products:write",
    "catalog",
    "content",
    "stories",
    "blog",
    "media:read",
    "media:write",
    "seo",
  ]),
};

export const ALL_ADMIN_ROLES: readonly AdminRole[] = ["owner", "manager", "editor"];
export const MANAGER_AND_OWNER_ROLES: readonly AdminRole[] = ["owner", "manager"];

export function hasAdminPermission(role: AdminRole | null | undefined, permission: AdminPermission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}

export function formatAdminRole(role: AdminRole | null | undefined): string {
  if (role === "owner") return "Owner";
  if (role === "manager") return "Manager";
  if (role === "editor") return "Editor";
  return "Guest";
}

function isMissingTableError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  return (
    error.code === "PGRST205" ||
    error.code === "42P01" ||
    Boolean(error.message && /Could not find the table|does not exist/i.test(error.message))
  );
}

export type AdminSessionMode = "authenticated" | "setup-preview" | "denied" | "unauthenticated";

export type AdminAuthContext = {
  configured: boolean;
  schemaReady: boolean;
  authenticated: boolean;
  isAdmin: boolean;
  userId: string | null;
  email: string | null;
  role: AdminRole | null;
  mode: AdminSessionMode;
  message: string;
};

export type AdminClientSession = {
  mode: "authenticated" | "setup-preview";
  email: string | null;
  role: AdminRole | null;
  isSubdomain: boolean;
};

export async function isAdminSubdomainRequest(): Promise<boolean> {
  const hdrs = await headers();
  if (hdrs.get(HEADER_ADMIN_SURFACE) === SURFACE_ADMIN_SUBDOMAIN) return true;
  const host = hdrs.get("x-forwarded-host") ?? hdrs.get("host");
  return isAdminHostname(host);
}

/**
 * Resolves the current server-side admin authentication and RBAC role context
 * directly from Supabase Auth + public.admin_users.
 * Never trusts client-provided roles, headers, or cookies.
 */
export async function getAdminAuthContext(): Promise<AdminAuthContext> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      configured: false,
      schemaReady: false,
      authenticated: false,
      isAdmin: false,
      userId: null,
      email: null,
      role: null,
      mode: "unauthenticated",
      message: "Authentication service is not configured for this environment.",
    };
  }

  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;

  // Probe admin_users table existence safely
  const { error: probeError } = await supabase.from("admin_users").select("user_id").limit(1);
  if (isMissingTableError(probeError)) {
    return {
      configured: true,
      schemaReady: false,
      authenticated: Boolean(user),
      isAdmin: false,
      userId: user?.id ?? null,
      email: user?.email ?? null,
      role: null,
      mode: "unauthenticated",
      message: "Supabase admin tables are not migrated yet. Run the SQL migrations in Supabase.",
    };
  }

  if (!user) {
    return {
      configured: true,
      schemaReady: true,
      authenticated: false,
      isAdmin: false,
      userId: null,
      email: null,
      role: null,
      mode: "unauthenticated",
      message: "Sign in with an authorized OHIRAA staff account.",
    };
  }

  const { data: adminRow, error: rowError } = await supabase
    .from("admin_users")
    .select("role, is_active")
    .eq("user_id", user.id)
    .maybeSingle();

  // Fallback to SECURITY DEFINER RPC in case RLS restricts direct select on admin_users
  if (rowError || !adminRow) {
    const { data: rpcFlag, error: rpcErr } = await supabase.rpc("is_admin");
    if (!rpcErr && Boolean(rpcFlag)) {
      return {
        configured: true,
        schemaReady: true,
        authenticated: true,
        isAdmin: true,
        userId: user.id,
        email: user.email ?? null,
        role: "editor",
        mode: "authenticated",
        message: "Authenticated as OHIRAA staff.",
      };
    }

    return {
      configured: true,
      schemaReady: true,
      authenticated: true,
      isAdmin: false,
      userId: user.id,
      email: user.email ?? null,
      role: null,
      mode: "denied",
      message: "This account does not have staff admin access.",
    };
  }

  if (!adminRow.is_active) {
    return {
      configured: true,
      schemaReady: true,
      authenticated: true,
      isAdmin: false,
      userId: user.id,
      email: user.email ?? null,
      role: null,
      mode: "denied",
      message: "This staff account has been deactivated.",
    };
  }

  const rawRole = String(adminRow.role ?? "").toLowerCase();
  const role: AdminRole =
    rawRole === "owner" || rawRole === "manager" || rawRole === "editor" ? rawRole : "editor";

  return {
    configured: true,
    schemaReady: true,
    authenticated: true,
    isAdmin: true,
    userId: user.id,
    email: user.email ?? null,
    role,
    mode: "authenticated",
    message: "Authenticated.",
  };
}

/**
 * Fail-closed guard for ALL /api/admin/* endpoints.
 * Enforces configured Supabase + schemaReady + authenticated session + active admin_users row + RBAC role/permission.
 */
export async function requireAdminApi(options?: {
  roles?: readonly AdminRole[];
  permission?: AdminPermission;
}) {
  const ctx = await getAdminAuthContext();

  if (!ctx.configured || !ctx.schemaReady) {
    return {
      supabase: null,
      ctx,
      errorResponse: NextResponse.json({ error: ctx.message }, { status: 503 }),
    };
  }

  if (!ctx.authenticated) {
    return {
      supabase: null,
      ctx,
      errorResponse: NextResponse.json({ error: ctx.message }, { status: 401 }),
    };
  }

  if (!ctx.isAdmin || !ctx.role) {
    return {
      supabase: null,
      ctx,
      errorResponse: NextResponse.json({ error: ctx.message }, { status: 403 }),
    };
  }

  if (options?.roles && !options.roles.includes(ctx.role)) {
    return {
      supabase: null,
      ctx,
      errorResponse: NextResponse.json(
        { error: "Your staff role does not have permission for this action." },
        { status: 403 },
      ),
    };
  }

  if (options?.permission && !hasAdminPermission(ctx.role, options.permission)) {
    return {
      supabase: null,
      ctx,
      errorResponse: NextResponse.json(
        { error: "Your staff role does not have permission for this action." },
        { status: 403 },
      ),
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      supabase: null,
      ctx,
      errorResponse: NextResponse.json({ error: "Database connection unavailable." }, { status: 503 }),
    };
  }

  return { supabase, ctx, errorResponse: null };
}

/**
 * Server-side workspace page guard executed in `src/app/admin/(workspace)/layout.tsx`.
 * - Authenticated active admin: allowed.
 * - Authenticated customer / inactive user: ALWAYS redirected to login with ?error=forbidden.
 * - Production or dedicated admin subdomain: ALWAYS fails closed to login.
 * - Local dev (`localhost`/`127.0.0.1`) ONLY when migrations haven't run yet: returns `setup-preview`
 *   so local setup UI remains accessible while all API routes remain strictly fail-closed.
 */
export async function assertAdminPageAccess(): Promise<AdminClientSession> {
  const hdrs = await headers();
  const host = hdrs.get("x-forwarded-host") ?? hdrs.get("host");
  const isSubdomain = hdrs.get(HEADER_ADMIN_SURFACE) === SURFACE_ADMIN_SUBDOMAIN || isAdminHostname(host);
  const loginHref = toAdminHref("/admin/login", isSubdomain);

  const ctx = await getAdminAuthContext();

  if (ctx.isAdmin && ctx.role) {
    return {
      mode: "authenticated",
      email: ctx.email,
      role: ctx.role,
      isSubdomain,
    };
  }

  // Customers or deactivated accounts are ALWAYS blocked everywhere (dev & prod)
  if (ctx.mode === "denied") {
    redirect(`${loginHref}?error=forbidden`);
  }

  // Allow non-sensitive setup UI ONLY on local dev host BEFORE migrations are applied
  const isLocalDev = process.env.NODE_ENV === "development" && isLocalHostname(host) && !isSubdomain;
  if (isLocalDev && !ctx.schemaReady) {
    return {
      mode: "setup-preview",
      email: null,
      role: null,
      isSubdomain,
    };
  }

  redirect(loginHref);
}
