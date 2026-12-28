import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { getAdminStoriesSnapshot } from "@/lib/stories/server";

export async function GET() {
  const { errorResponse } = await requireAdminApi({ permission: "stories" });
  if (errorResponse) return errorResponse;

  const snapshot = await getAdminStoriesSnapshot();
  return NextResponse.json(snapshot);
}
