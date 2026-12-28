import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getTaxonomySnapshot } from "@/lib/admin/services/supabase-products";

export async function GET() {
  const { errorResponse } = await requireAdminApi({ permission: "catalog" });
  if (errorResponse) return errorResponse;

  const taxonomy = await getTaxonomySnapshot();
  return NextResponse.json(taxonomy);
}
