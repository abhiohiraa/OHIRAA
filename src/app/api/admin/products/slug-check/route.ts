import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { allCollectionProducts } from "@/lib/collection-catalogs";

export async function GET(request: Request) {
  const { supabase, errorResponse } = await requireAdminApi({ permission: "products:read" });
  if (errorResponse || !supabase) return errorResponse;

  const { searchParams } = new URL(request.url);
  const slug = (searchParams.get("slug") ?? "").trim().toLowerCase();
  const excludeId = (searchParams.get("excludeId") ?? "").trim();

  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return NextResponse.json({
      available: false,
      reason: "Use lowercase letters, numbers, and hyphens only.",
    });
  }

  const staticConflict = allCollectionProducts.some(
    (p) => p.slug.toLowerCase() === slug && p.slug.toLowerCase() !== excludeId.toLowerCase(),
  );

  let query = supabase.from("products").select("id").eq("slug", slug).limit(1);
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(excludeId)) {
    query = query.neq("id", excludeId);
  }
  const { data, error } = await query;
  if (!error && data && data.length > 0) {
    return NextResponse.json({
      available: false,
      reason: "This URL slug is already used by another product.",
    });
  }

  if (staticConflict) {
    return NextResponse.json({
      available: false,
      reason: "This URL slug matches an existing storefront product.",
    });
  }

  return NextResponse.json({ available: true, reason: "" });
}
