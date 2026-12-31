import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import {
  getAdminCollectionSeoByKey,
  saveAdminCollectionSeo,
  type SaveCollectionSeoPayload,
} from "@/lib/collection-seo/server";

export async function GET(
  _request: Request,
  context: { params: Promise<{ key: string }> },
) {
  const { errorResponse } = await requireAdminApi({ permission: "seo" });
  if (errorResponse) return errorResponse;

  const { key } = await context.params;
  const result = await getAdminCollectionSeoByKey(decodeURIComponent(key));
  if (!result.record) {
    return NextResponse.json({ error: result.message ?? "Collection not found." }, { status: 404 });
  }
  return NextResponse.json(result);
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ key: string }> },
) {
  const { ctx, errorResponse } = await requireAdminApi({ permission: "seo" });
  if (errorResponse) return errorResponse;

  const { key } = await context.params;
  let body: Partial<SaveCollectionSeoPayload>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const saved = await saveAdminCollectionSeo(
    {
      ...body,
      key: decodeURIComponent(key),
    },
    ctx.userId,
  );

  if (!saved.ok) {
    return NextResponse.json({ error: saved.error }, { status: saved.status });
  }

  return NextResponse.json(saved);
}
