import type { Metadata } from "next";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { createSupabasePublicClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { sanitizeRichTextHtml } from "@/lib/sanitize-html";
import { getCanonicalUrl } from "@/lib/subcategory-routes";
import type {
  CollectionContentStatus,
  CollectionPageType,
  CollectionSeoRecord,
  PublicCollectionSeoPayload,
} from "./types";
import {
  emptyCollectionSeoRecord,
  findKnownCollectionByRoute,
  findKnownCollectionBySlug,
  getAllKnownCollectionRegistry,
  normalizeRoutePath,
  sanitizeCanonicalUrl,
  sanitizeFaqs,
  sanitizeInternalOrExternalHref,
  sanitizeRelatedCollectionIds,
  sanitizeSections,
} from "./utils";

function isMissingColumnOrTable(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  return (
    error.code === "PGRST205" ||
    error.code === "PGRST204" ||
    error.code === "42P01" ||
    error.code === "42703" ||
    Boolean(error.message && /Could not find|does not exist|column .* does not exist/i.test(error.message))
  );
}

function mapAdminRow(row: Record<string, unknown>): CollectionSeoRecord {
  const slug = String(row.slug ?? "");
  const routePath = row.route_path
    ? normalizeRoutePath(String(row.route_path))
    : (findKnownCollectionBySlug(slug)?.routePath ?? `/${slug}`);
  const ref = findKnownCollectionBySlug(slug) ?? findKnownCollectionByRoute(routePath);
  const rawPageType = String(row.page_type ?? ref?.pageType ?? "curated");
  const pageType: CollectionPageType =
    rawPageType === "main" || rawPageType === "subcategory" || rawPageType === "curated"
      ? rawPageType
      : "curated";

  return {
    id: String(row.id ?? `ref:${slug}`),
    slug,
    routePath,
    pageType,
    title: String(row.title ?? ref?.title ?? slug),
    thumbnailUrl: String(row.thumbnail_url || ref?.image || ""),
    shortDescription: String(row.short_description ?? ""),
    seoContent: sanitizeRichTextHtml(String(row.seo_content ?? "")),
    contentSections: sanitizeSections(row.content_sections),
    faqItems: sanitizeFaqs(row.faq_items),
    relatedCollectionIds: sanitizeRelatedCollectionIds(row.related_collection_ids, slug),
    seoTitle: String(row.seo_title || ref?.defaultSeoTitle || ""),
    metaDescription: String(row.meta_description || ref?.defaultMetaDescription || ""),
    canonicalUrl: String(row.canonical_url ?? ""),
    ogImageUrl: String(row.og_image_url || ref?.image || ""),
    robotsIndex: row.robots_index !== false,
    robotsFollow: row.robots_follow !== false,
    contentEnabled: row.content_enabled !== false,
    contentStatus: row.content_status === "published" ? "published" : "draft",
    readMoreEnabled: row.read_more_enabled !== false,
    publishedAt: typeof row.published_at === "string" ? row.published_at : null,
    updatedAt: typeof row.updated_at === "string" ? row.updated_at : null,
    persisted: true,
  };
}

function buildPublicPayload(row: Record<string, unknown>): PublicCollectionSeoPayload {
  const slug = String(row.slug ?? "");
  const routePath = normalizeRoutePath(String(row.route_path ?? `/${slug}`));
  const registry = getAllKnownCollectionRegistry();
  const bySlug = new Map(registry.map((r) => [r.slug, r]));
  const selfRef = bySlug.get(slug);
  const relatedSlugs = sanitizeRelatedCollectionIds(row.related_collection_ids, slug);

  const relatedCollections = relatedSlugs.flatMap((relSlug) => {
    const ref = bySlug.get(relSlug);
    if (!ref) return [];
    return [
      {
        slug: ref.slug,
        title: ref.title,
        href: ref.routePath,
        image: ref.image,
        imageAlt: ref.imageAlt,
      },
    ];
  });

  const sections = sanitizeSections(row.content_sections).filter((s) => s.enabled);
  const faqs = sanitizeFaqs(row.faq_items).filter(
    (f) => f.enabled && f.question.trim().length > 0 && f.answer.trim().length > 0,
  );
  const rawPageType = String(row.page_type ?? selfRef?.pageType ?? "curated");
  const pageType: CollectionPageType =
    rawPageType === "main" || rawPageType === "subcategory" || rawPageType === "curated"
      ? rawPageType
      : "curated";

  return {
    slug,
    routePath,
    pageType,
    title: String(row.title ?? selfRef?.title ?? slug),
    thumbnailUrl: String(row.thumbnail_url || selfRef?.image || ""),
    shortDescription: String(row.short_description ?? "").trim(),
    seoContent: sanitizeRichTextHtml(String(row.seo_content ?? "")),
    contentSections: sections,
    faqItems: faqs,
    relatedCollections,
    seoTitle: String(row.seo_title ?? "").trim(),
    metaDescription: String(row.meta_description ?? "").trim(),
    canonicalUrl: sanitizeCanonicalUrl(String(row.canonical_url ?? "")),
    ogImageUrl: sanitizeInternalOrExternalHref(String(row.og_image_url ?? "")),
    robotsIndex: row.robots_index !== false,
    robotsFollow: row.robots_follow !== false,
    readMoreEnabled: row.read_more_enabled !== false,
    publishedAt: typeof row.published_at === "string" ? row.published_at : null,
    updatedAt: typeof row.updated_at === "string" ? row.updated_at : null,
  };
}

/**
 * Convert an admin record (even a draft!) into the storefront payload shape
 * strictly for authenticated admin preview rendering.
 */
export function recordToPreviewPayload(record: CollectionSeoRecord): PublicCollectionSeoPayload {
  return buildPublicPayload({
    slug: record.slug,
    route_path: record.routePath,
    page_type: record.pageType,
    title: record.title,
    thumbnail_url: record.thumbnailUrl,
    short_description: record.shortDescription,
    seo_content: record.seoContent,
    content_sections: record.contentSections,
    faq_items: record.faqItems,
    related_collection_ids: record.relatedCollectionIds,
    seo_title: record.seoTitle,
    meta_description: record.metaDescription,
    canonical_url: record.canonicalUrl,
    og_image_url: record.ogImageUrl,
    robots_index: record.robotsIndex,
    robots_follow: record.robotsFollow,
    read_more_enabled: record.readMoreEnabled,
    published_at: record.publishedAt,
    updated_at: record.updatedAt,
  });
}

const fetchPublishedMapCached = unstable_cache(
  async (): Promise<Record<string, PublicCollectionSeoPayload>> => {
    const supabase = createSupabasePublicClient();
    if (!supabase) return {};

    const { data, error } = await supabase
      .from("collection_seo_published")
      .select("*");

    if (error) {
      if (!isMissingColumnOrTable(error)) {
        console.error("[collection-seo] Failed to load published SEO:", error.code, error.message);
      }
      return {};
    }
    if (!data) return {};

    const map: Record<string, PublicCollectionSeoPayload> = {};
    for (const row of data) {
      const payload = buildPublicPayload(row as Record<string, unknown>);
      map[payload.routePath] = payload;
    }
    return map;
  },
  ["public-collection-seo-map"],
  {
    tags: ["collection-seo"],
    revalidate: 300,
  },
);

/**
 * Read published SEO content for a collection route.
 * Cookie-less and cached so storefront pages remain statically fast;
 * invalidated immediately on admin publish via `revalidateCollectionSeo()`.
 */
export async function getPublicCollectionSeo(
  routePath: string,
): Promise<PublicCollectionSeoPayload | null> {
  const normalized = normalizeRoutePath(routePath);
  const map = await fetchPublishedMapCached();
  return map[normalized] ?? null;
}

export async function getAllPublishedCollectionSeo(): Promise<Record<string, PublicCollectionSeoPayload>> {
  return fetchPublishedMapCached();
}

export function hasVisibleBodySeoContent(seo: PublicCollectionSeoPayload | null | undefined): boolean {
  if (!seo) return false;
  return Boolean(
    seo.seoContent.trim() ||
      seo.contentSections.length > 0 ||
      seo.faqItems.length > 0 ||
      seo.relatedCollections.length > 0,
  );
}

/**
 * Merge published admin SEO metadata onto a route's base Next.js Metadata
 * without breaking canonicals or creating duplicate metadata.
 */
export function mergeCollectionMetadata(
  base: Metadata,
  seo: PublicCollectionSeoPayload | null,
  defaultRoutePath: string,
): Metadata {
  if (!seo) return base;

  const title = seo.seoTitle || base.title;
  const description = seo.metaDescription || base.description;
  const canonical = seo.canonicalUrl || getCanonicalUrl(defaultRoutePath);
  const ogImage = seo.ogImageUrl
    ? seo.ogImageUrl.startsWith("/")
      ? getCanonicalUrl(seo.ogImageUrl)
      : seo.ogImageUrl
    : undefined;

  return {
    ...base,
    title,
    description,
    alternates: {
      ...(base.alternates ?? {}),
      canonical,
    },
    robots: {
      index: seo.robotsIndex,
      follow: seo.robotsFollow,
    },
    openGraph: {
      ...(base.openGraph ?? {}),
      title: typeof title === "string" ? title : undefined,
      description: typeof description === "string" ? description : undefined,
      url: canonical,
      type: "website",
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
  };
}

/**
 * Clean Schema.org CollectionPage structured data without fabricated ratings or reviews.
 */
export function buildCollectionPageJsonLd(input: {
  name: string;
  path: string;
  description?: string;
  itemCount?: number;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: input.name,
    url: getCanonicalUrl(input.path),
    ...(input.description ? { description: input.description } : {}),
    ...(typeof input.itemCount === "number" ? { numberOfItems: input.itemCount } : {}),
    isPartOf: {
      "@type": "WebSite",
      name: "OHIRAA",
      url: getCanonicalUrl("/"),
    },
  };
}

// =============================================================================
// Admin server operations (caller must already enforce requireAdminApi/Auth!)
// =============================================================================

export type AdminCollectionSeoListResult = {
  schemaReady: boolean;
  message: string;
  records: CollectionSeoRecord[];
};

export async function listAdminCollectionSeoRecords(): Promise<AdminCollectionSeoListResult> {
  const registry = getAllKnownCollectionRegistry();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      schemaReady: false,
      message: "Supabase is not configured in this environment.",
      records: registry.map(emptyCollectionSeoRecord),
    };
  }

  const { data, error } = await supabase
    .from("collections")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    const missing = isMissingColumnOrTable(error);
    return {
      schemaReady: !missing,
      message: missing
        ? "Run the Collection SEO SQL migration in Supabase to enable saving and publishing."
        : error.message,
      records: registry.map(emptyCollectionSeoRecord),
    };
  }

  const dbBySlug = new Map<string, CollectionSeoRecord>();
  const dbByRoute = new Map<string, CollectionSeoRecord>();
  const extras: CollectionSeoRecord[] = [];
  const knownSlugs = new Set(registry.map((r) => r.slug));

  for (const row of data ?? []) {
    const rec = mapAdminRow(row as Record<string, unknown>);
    dbBySlug.set(rec.slug, rec);
    dbByRoute.set(rec.routePath, rec);
    if (!knownSlugs.has(rec.slug)) {
      extras.push(rec);
    }
  }

  const merged = registry.map(
    (ref) => dbByRoute.get(ref.routePath) ?? dbBySlug.get(ref.slug) ?? emptyCollectionSeoRecord(ref),
  );

  return {
    schemaReady: true,
    message: "Connected to Supabase.",
    records: [...merged, ...extras],
  };
}

export async function getAdminCollectionSeoByKey(key: string): Promise<{
  schemaReady: boolean;
  record: CollectionSeoRecord | null;
  message?: string;
}> {
  const normalizedKey = key.startsWith("catalog-") ? key.slice(8) : key.startsWith("ref:") ? key.slice(4) : key;
  const supabase = await createSupabaseServerClient();
  const fallbackRef = findKnownCollectionBySlug(normalizedKey);

  if (!supabase) {
    return {
      schemaReady: false,
      record: fallbackRef ? emptyCollectionSeoRecord(fallbackRef) : null,
      message: "Supabase is not configured in this environment.",
    };
  }

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(normalizedKey);
  const query = isUuid
    ? supabase.from("collections").select("*").eq("id", normalizedKey).maybeSingle()
    : supabase.from("collections").select("*").eq("slug", normalizedKey).maybeSingle();

  const { data, error } = await query;
  if (error) {
    const missing = isMissingColumnOrTable(error);
    return {
      schemaReady: !missing,
      record: fallbackRef ? emptyCollectionSeoRecord(fallbackRef) : null,
      message: missing
        ? "Run the Collection SEO SQL migration in Supabase to enable saving and publishing."
        : error.message,
    };
  }

  if (data) {
    return { schemaReady: true, record: mapAdminRow(data as Record<string, unknown>) };
  }

  if (fallbackRef) {
    return { schemaReady: true, record: emptyCollectionSeoRecord(fallbackRef) };
  }

  return { schemaReady: true, record: null, message: "Collection not found." };
}

export type SaveCollectionSeoPayload = {
  key: string;
  title?: string;
  thumbnailUrl?: string;
  shortDescription?: string;
  seoContent?: string;
  contentSections?: unknown;
  faqItems?: unknown;
  relatedCollectionIds?: unknown;
  seoTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  ogImageUrl?: string;
  robotsIndex?: boolean;
  robotsFollow?: boolean;
  contentEnabled?: boolean;
  contentStatus?: CollectionContentStatus;
  readMoreEnabled?: boolean;
};

export async function saveAdminCollectionSeo(
  payload: SaveCollectionSeoPayload,
  userId: string | null,
): Promise<{ ok: true; record: CollectionSeoRecord } | { ok: false; status: number; error: string }> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, status: 503, error: "Supabase is not configured in this environment." };
  }

  const normalizedKey = payload.key.startsWith("catalog-")
    ? payload.key.slice(8)
    : payload.key.startsWith("ref:")
      ? payload.key.slice(4)
      : payload.key;

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(normalizedKey);
  const existingQuery = isUuid
    ? supabase.from("collections").select("*").eq("id", normalizedKey).maybeSingle()
    : supabase.from("collections").select("*").eq("slug", normalizedKey).maybeSingle();

  const { data: existingRow, error: lookupError } = await existingQuery;
  if (lookupError) {
    if (isMissingColumnOrTable(lookupError)) {
      return {
        ok: false,
        status: 503,
        error: "Collection SEO SQL migration has not been run yet in Supabase.",
      };
    }
    return { ok: false, status: 500, error: lookupError.message };
  }

  const fallbackRef = existingRow
    ? findKnownCollectionBySlug(String(existingRow.slug))
    : findKnownCollectionBySlug(normalizedKey);

  const slug = existingRow ? String(existingRow.slug) : fallbackRef?.slug;
  if (!slug) {
    return { ok: false, status: 404, error: "Collection not found." };
  }

  const routePath = existingRow?.route_path
    ? normalizeRoutePath(String(existingRow.route_path))
    : (fallbackRef?.routePath ?? `/${slug}`);
  const pageType: CollectionPageType =
    existingRow?.page_type === "main" ||
    existingRow?.page_type === "subcategory" ||
    existingRow?.page_type === "curated"
      ? existingRow.page_type
      : (fallbackRef?.pageType ?? "curated");

  const nextStatus: CollectionContentStatus =
    payload.contentStatus === "published" ? "published" : "draft";

  const canonicalUrl = sanitizeCanonicalUrl(String(payload.canonicalUrl ?? ""));
  const ogImageUrl = sanitizeInternalOrExternalHref(String(payload.ogImageUrl ?? ""));
  const thumbnailUrl = sanitizeInternalOrExternalHref(
    String(payload.thumbnailUrl ?? existingRow?.thumbnail_url ?? fallbackRef?.image ?? ""),
  );

  const dbPayload = {
    title: String(payload.title ?? existingRow?.title ?? fallbackRef?.title ?? slug).trim().slice(0, 160),
    page_type: pageType,
    route_path: routePath,
    thumbnail_url: thumbnailUrl,
    short_description: String(payload.shortDescription ?? "").trim().slice(0, 1200),
    seo_content: sanitizeRichTextHtml(String(payload.seoContent ?? "")),
    content_sections: sanitizeSections(payload.contentSections),
    faq_items: sanitizeFaqs(payload.faqItems),
    related_collection_ids: sanitizeRelatedCollectionIds(payload.relatedCollectionIds, slug),
    seo_title: String(payload.seoTitle ?? "").trim().slice(0, 180),
    meta_description: String(payload.metaDescription ?? "").trim().slice(0, 360),
    canonical_url: canonicalUrl,
    og_image_url: ogImageUrl,
    robots_index: payload.robotsIndex !== false,
    robots_follow: payload.robotsFollow !== false,
    content_enabled: payload.contentEnabled !== false,
    content_status: nextStatus,
    read_more_enabled: payload.readMoreEnabled !== false,
    published_at:
      nextStatus === "published"
        ? (typeof existingRow?.published_at === "string" && existingRow.published_at
            ? existingRow.published_at
            : new Date().toISOString())
        : (existingRow?.published_at ?? null),
    updated_by: userId,
  };

  let savedRow: Record<string, unknown> | null = null;
  if (existingRow) {
    const { data, error } = await supabase
      .from("collections")
      .update(dbPayload)
      .eq("id", existingRow.id)
      .select("*")
      .single();
    if (error) {
      if (isMissingColumnOrTable(error)) {
        return {
          ok: false,
          status: 503,
          error: "Collection SEO SQL migration has not been run yet in Supabase.",
        };
      }
      return { ok: false, status: 500, error: error.message };
    }
    savedRow = data as Record<string, unknown>;
  } else {
    const { data, error } = await supabase
      .from("collections")
      .insert({
        slug,
        description: fallbackRef?.defaultMetaDescription ?? "",
        status: "active",
        is_visible: true,
        ...dbPayload,
      })
      .select("*")
      .single();
    if (error) {
      if (isMissingColumnOrTable(error)) {
        return {
          ok: false,
          status: 503,
          error: "Collection SEO SQL migration has not been run yet in Supabase.",
        };
      }
      return { ok: false, status: 500, error: error.message };
    }
    savedRow = data as Record<string, unknown>;
  }

  revalidateCollectionSeo([routePath]);
  return { ok: true, record: mapAdminRow(savedRow) };
}

export function revalidateCollectionSeo(routePaths: string[] = []) {
  revalidateTag("collection-seo", { expire: 0 });
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/collections");
  for (const rawPath of routePaths) {
    const normalized = normalizeRoutePath(rawPath);
    revalidatePath(normalized);
  }
}
