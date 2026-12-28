import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { getSupabasePublishableKey, getSupabaseUrl } from "./config";

type PendingCookie = {
  name: string;
  value: string;
  options?: Parameters<NextResponse["cookies"]["set"]>[2];
};

/**
 * Refreshes an existing Supabase auth session cookie if present and returns
 * any updated cookies so proxy rewrites/redirects preserve refreshed sessions.
 */
export async function refreshSupabaseSession(request: NextRequest): Promise<PendingCookie[]> {
  const url = getSupabaseUrl();
  const key = getSupabasePublishableKey();
  if (!url || !key) {
    return [];
  }

  // Skip remote auth refresh for visitors without a Supabase session cookie.
  const hasAuthCookie = request.cookies.getAll().some((cookie) => cookie.name.startsWith("sb-"));
  if (!hasAuthCookie) {
    return [];
  }

  const pendingCookies: PendingCookie[] = [];

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          request.cookies.set(name, value);
          pendingCookies.push({ name, value, options });
        });
      },
    },
  });

  // Refresh the auth session cookie when expired.
  await supabase.auth.getUser();

  return pendingCookies;
}

export function applySupabaseCookies(response: NextResponse, cookies: PendingCookie[]): NextResponse {
  cookies.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options);
  });
  return response;
}

export async function updateSupabaseSession(request: NextRequest): Promise<NextResponse> {
  const pending = await refreshSupabaseSession(request);
  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });
  return applySupabaseCookies(response, pending);
}
