import { NextResponse } from "next/server";
import { getSafeNextPath, isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = getSafeNextPath(searchParams.get("next"), "/account");

  if (!isSupabaseConfigured() || !code) {
    return NextResponse.redirect(`${origin}/account/login?error=auth_callback`);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}/account/login?error=auth_unavailable`);
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(`${origin}/account/login?error=verification_failed`);
  }

  return NextResponse.redirect(`${origin}${next}`);
}
