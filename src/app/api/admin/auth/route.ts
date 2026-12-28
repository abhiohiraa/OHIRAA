import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Authentication service is currently unavailable." },
      { status: 503 },
    );
  }

  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid login request." }, { status: 400 });
  }

  const email = (body.email ?? "").trim();
  const password = body.password ?? "";
  if (!email || !password) {
    return NextResponse.json({ error: "Enter both email and password." }, { status: 400 });
  }

  const { data: authData, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !authData.user) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const { data: isAdmin, error: roleError } = await supabase.rpc("is_admin");
  if (roleError || !isAdmin) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: "This account does not have staff admin access." },
      { status: 403 },
    );
  }

  // Read assigned RBAC role (owner / manager / editor) for the session response.
  const { data: adminRow } = await supabase
    .from("admin_users")
    .select("role, is_active")
    .eq("user_id", authData.user.id)
    .maybeSingle();

  if (adminRow && !adminRow.is_active) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: "This staff account has been deactivated." },
      { status: 403 },
    );
  }

  return NextResponse.json({
    ok: true,
    email: authData.user.email ?? null,
    role: adminRow?.role ?? "editor",
  });
}

export async function DELETE() {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  return NextResponse.json({ ok: true });
}
