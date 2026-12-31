import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { listAdminCollectionSeoRecords } from "@/lib/collection-seo/server";

export async function GET() {
  const { errorResponse } = await requireAdminApi({ permission: "seo" });
  if (errorResponse) return errorResponse;

  const result = await listAdminCollectionSeoRecords();
  return NextResponse.json(result);
}
