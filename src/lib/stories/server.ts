import { unstable_cache } from "next/cache";
import { createSupabasePublicClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { getFallbackStoriesPayload } from "./fallback";
import {
  DEFAULT_STORY_SETTINGS,
  type HomepageStorySettings,
  type LinkedProductSummary,
  type ShoppableReel,
  type StoriesAdminSnapshot,
  type StoriesStorefrontPayload,
  type StoryCategory,
  type StoryItem,
  type StoryPublishStatus,
} from "./types";

function isMissingTable(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  return (
    error.code === "PGRST205" ||
    error.code === "42P01" ||
    Boolean(error.message && /Could not find the table|does not exist/i.test(error.message))
  );
}

function isWithinSchedule(startsAt: string | null, endsAt: string | null, nowMs: number): boolean {
  if (startsAt && Date.parse(startsAt) > nowMs) return false;
  if (endsAt && Date.parse(endsAt) < nowMs) return false;
  return true;
}

function mapProductRow(row: any): LinkedProductSummary {
  const mediaList = Array.isArray(row.product_media) ? [...row.product_media] : [];
  mediaList.sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  const featuredImg =
    mediaList.find((m: any) => m.is_featured && m.kind === "image")?.public_url ??
    mediaList.find((m: any) => m.kind === "image")?.public_url ??
    "";

  const variants = Array.isArray(row.product_variants) ? row.product_variants : [];
  const activeVariants = variants.filter((v: any) => v.enabled !== false);
  const inStock = activeVariants.length
    ? activeVariants.some(
        (v: any) => !v.track_inventory || (v.inventory_quantity ?? 0) > 0 || v.continue_selling,
      )
    : !row.track_inventory || (row.inventory_quantity ?? 0) > 0 || row.continue_selling;

  return {
    id: row.id,
    slug: row.slug,
    title: row.title ?? "Untitled product",
    image: featuredImg,
    price: Number(row.price_minor ?? 0) / 100,
    compareAtPrice:
      row.compare_at_price_minor !== null && row.compare_at_price_minor !== undefined
        ? Number(row.compare_at_price_minor) / 100
        : undefined,
    inStock: Boolean(inStock),
    published: row.status === "active" && Boolean(row.online_store_published),
    href: `/products/${row.slug}`,
  };
}

function mapSettingsRow(row: any): HomepageStorySettings {
  if (!row) return { ...DEFAULT_STORY_SETTINGS };
  return {
    enabled: row.enabled !== false,
    storiesHeading: row.stories_heading || "Stories",
    reelsHeading: row.reels_heading || "Watch & Buy",
    subtitle: row.subtitle || "",
    maxVisibleReels: Number(row.max_visible_reels ?? 8),
    backgroundTheme:
      row.background_theme === "ivory" || row.background_theme === "linen"
        ? row.background_theme
        : "white",
    showStories: row.show_stories !== false,
    showReels: row.show_reels !== false,
    autoplay: row.autoplay !== false,
    showControls: row.show_controls !== false,
    updatedAt: row.updated_at ?? undefined,
  };
}

const PUBLIC_PRODUCT_SELECT =
  "id, slug, title, price_minor, compare_at_price_minor, status, online_store_published, track_inventory, inventory_quantity, continue_selling, product_media(public_url, is_featured, kind, sort_order), product_variants(enabled, track_inventory, inventory_quantity, continue_selling)";

type CachedPublicStoriesRows = {
  missingTable: boolean;
  settings: HomepageStorySettings;
  categories: Array<{
    id: string;
    name: string;
    slug: string;
    cover_image_url: string | null;
    description: string | null;
    sort_order: number | null;
    status: StoryPublishStatus;
    starts_at: string | null;
    ends_at: string | null;
  }>;
  stories: StoryItem[];
  reels: ShoppableReel[];
};

const fetchPublicStoriesCached = unstable_cache(
  async (): Promise<CachedPublicStoriesRows | null> => {
    const supabase = createSupabasePublicClient();
    if (!supabase) return null;

    const [settingsRes, catRes, storyRes, reelRes] = await Promise.all([
      supabase
        .from("homepage_story_settings")
        .select(
          "enabled, stories_heading, reels_heading, subtitle, max_visible_reels, background_theme, show_stories, show_reels, autoplay, show_controls, updated_at",
        )
        .eq("id", 1)
        .maybeSingle(),
      supabase
        .from("story_categories")
        .select("id, name, slug, cover_image_url, description, sort_order, status, starts_at, ends_at")
        .eq("status", "published")
        .order("sort_order"),
      supabase
        .from("stories")
        .select(
          `id, category_id, title, media_type, media_url, thumbnail_url, description, sort_order, status, starts_at, ends_at, story_products(sort_order, product_id, products(${PUBLIC_PRODUCT_SELECT}))`,
        )
        .eq("status", "published")
        .order("sort_order"),
      supabase
        .from("shoppable_reels")
        .select(
          `id, title, description, video_url, thumbnail_url, category_id, duration_seconds, featured, show_on_homepage, sort_order, status, starts_at, ends_at, reel_products(sort_order, product_id, products(${PUBLIC_PRODUCT_SELECT}))`,
        )
        .eq("status", "published")
        .eq("show_on_homepage", true)
        .order("featured", { ascending: false })
        .order("sort_order"),
    ]);

    if (isMissingTable(catRes.error) || isMissingTable(reelRes.error)) {
      return {
        missingTable: true,
        settings: { ...DEFAULT_STORY_SETTINGS },
        categories: [],
        stories: [],
        reels: [],
      };
    }

    const settings = mapSettingsRow(settingsRes.data);

    const stories: StoryItem[] = (storyRes.data ?? []).map((row) => {
      const links = Array.isArray(row.story_products) ? [...row.story_products] : [];
      links.sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
      const linkedProducts = links
        .map((l: any) => l.products)
        .filter((p: any) => p && p.status === "active" && p.online_store_published)
        .map(mapProductRow);

      return {
        id: row.id,
        categoryId: row.category_id,
        title: row.title,
        mediaType: row.media_type === "video" ? "video" : "image",
        mediaUrl: row.media_url,
        thumbnailUrl: row.thumbnail_url || row.media_url,
        description: row.description ?? "",
        sortOrder: row.sort_order ?? 0,
        status: row.status,
        startsAt: row.starts_at,
        endsAt: row.ends_at,
        productIds: linkedProducts.map((p) => p.id),
        products: linkedProducts,
      };
    });

    const reels: ShoppableReel[] = (reelRes.data ?? []).map((r) => {
      const links = Array.isArray(r.reel_products) ? [...r.reel_products] : [];
      links.sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
      const linkedProducts = links
        .map((l: any) => l.products)
        .filter((p: any) => p && p.status === "active" && p.online_store_published)
        .map(mapProductRow);

      return {
        id: r.id,
        title: r.title,
        description: r.description ?? "",
        videoUrl: r.video_url,
        thumbnailUrl: r.thumbnail_url ?? "",
        categoryId: r.category_id ?? null,
        durationSeconds: r.duration_seconds ?? null,
        featured: Boolean(r.featured),
        showOnHomepage: Boolean(r.show_on_homepage),
        sortOrder: r.sort_order ?? 0,
        status: r.status,
        startsAt: r.starts_at,
        endsAt: r.ends_at,
        productIds: linkedProducts.map((p) => p.id),
        products: linkedProducts,
      };
    });

    return {
      missingTable: false,
      settings,
      categories: catRes.data ?? [],
      stories,
      reels,
    };
  },
  ["public-stories"],
  {
    tags: ["stories"],
    revalidate: 300,
  },
);

/**
 * Public homepage data loader.
 * Uses a cookie-less cached query so the homepage stays statically cacheable
 * while invalidating immediately on admin saves via `revalidateTag("stories", "max")`.
 * Returns null gracefully when disabled, empty, or before migration runs.
 */
export async function getPublicStoriesPayload(): Promise<StoriesStorefrontPayload | null> {
  const cached = await fetchPublicStoriesCached();
  if (!cached || cached.missingTable) return getFallbackStoriesPayload();

  const { settings } = cached;
  if (!settings.enabled) return null;

  const nowMs = Date.now();

  const storiesByCategory = new Map<string, StoryItem[]>();
  for (const item of cached.stories) {
    if (!isWithinSchedule(item.startsAt, item.endsAt, nowMs)) continue;
    const list = storiesByCategory.get(item.categoryId) ?? [];
    list.push(item);
    storiesByCategory.set(item.categoryId, list);
  }

  const categories: StoryCategory[] = cached.categories
    .filter((c) => isWithinSchedule(c.starts_at, c.ends_at, nowMs))
    .map((c) => {
      const catStories = storiesByCategory.get(c.id) ?? [];
      return {
        id: c.id,
        name: c.name,
        slug: c.slug,
        coverImageUrl: c.cover_image_url || catStories[0]?.thumbnailUrl || "",
        description: c.description ?? "",
        sortOrder: c.sort_order ?? 0,
        status: c.status,
        startsAt: c.starts_at,
        endsAt: c.ends_at,
        stories: catStories,
        storyCount: catStories.length,
      };
    })
    .filter((c) => c.stories.length > 0);

  const reels: ShoppableReel[] = cached.reels
    .filter((r) => isWithinSchedule(r.startsAt, r.endsAt, nowMs))
    .slice(0, settings.maxVisibleReels);

  const hasStories = settings.showStories && categories.length > 0;
  const hasReels = settings.showReels && reels.length > 0;
  if (!hasStories && !hasReels) {
    const fallback = getFallbackStoriesPayload();
    return {
      settings,
      categories: settings.showStories ? fallback.categories : [],
      reels: settings.showReels ? fallback.reels : [],
    };
  }

  return {
    settings,
    categories: settings.showStories ? categories : [],
    reels: settings.showReels ? reels : [],
  };
}

/**
 * Full admin workspace snapshot (drafts, scheduled, published, archived + linked products).
 */
export async function getAdminStoriesSnapshot(): Promise<StoriesAdminSnapshot> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      settings: { ...DEFAULT_STORY_SETTINGS },
      categories: [],
      stories: [],
      reels: [],
      availableProducts: [],
      backendStatus: {
        configured: false,
        schemaReady: false,
        authenticated: false,
        isAdmin: false,
        message: "Supabase is not configured in this environment.",
      },
    };
  }

  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;

  const probe = await supabase.from("story_categories").select("id").limit(1);
  if (isMissingTable(probe.error)) {
    return {
      settings: { ...DEFAULT_STORY_SETTINGS },
      categories: [],
      stories: [],
      reels: [],
      availableProducts: [],
      backendStatus: {
        configured: true,
        schemaReady: false,
        authenticated: Boolean(user),
        isAdmin: false,
        message:
          "Supabase is connected, but the Stories & Reels SQL migration has not been executed yet.",
      },
    };
  }

  const { data: adminFlag } = user ? await supabase.rpc("is_admin") : { data: false };
  const isAdmin = Boolean(adminFlag);

  if (!user || !isAdmin) {
    return {
      settings: { ...DEFAULT_STORY_SETTINGS },
      categories: [],
      stories: [],
      reels: [],
      availableProducts: [],
      backendStatus: {
        configured: true,
        schemaReady: true,
        authenticated: Boolean(user),
        isAdmin: false,
        message: !user
          ? "Sign in with an authorized staff account to manage Stories & Reels."
          : "Your account does not have staff admin permissions.",
      },
    };
  }

  const [settingsRes, catRes, storyRes, reelRes, prodRes] = await Promise.all([
    supabase.from("homepage_story_settings").select("*").eq("id", 1).maybeSingle(),
    supabase.from("story_categories").select("*").order("sort_order"),
    supabase
      .from("stories")
      .select("*, story_products(sort_order, product_id)")
      .order("sort_order"),
    supabase
      .from("shoppable_reels")
      .select("*, reel_products(sort_order, product_id)")
      .order("sort_order"),
    supabase
      .from("products")
      .select("*, product_media(*), product_variants(*)")
      .order("updated_at", { ascending: false })
      .limit(200),
  ]);

  const availableProducts = (prodRes.data ?? []).map(mapProductRow);
  const productById = new Map(availableProducts.map((p) => [p.id, p]));
  const categoryNameById = new Map((catRes.data ?? []).map((c) => [c.id, c.name]));

  const stories: StoryItem[] = (storyRes.data ?? []).map((row) => {
    const links = Array.isArray(row.story_products) ? [...row.story_products] : [];
    links.sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    const productIds = links.map((l: any) => l.product_id as string);
    return {
      id: row.id,
      categoryId: row.category_id,
      categoryName: categoryNameById.get(row.category_id) ?? "",
      title: row.title,
      mediaType: row.media_type === "video" ? "video" : "image",
      mediaUrl: row.media_url,
      thumbnailUrl: row.thumbnail_url ?? "",
      description: row.description ?? "",
      sortOrder: row.sort_order ?? 0,
      status: row.status,
      startsAt: row.starts_at,
      endsAt: row.ends_at,
      productIds,
      products: productIds.flatMap((id) => {
        const p = productById.get(id);
        return p ? [p] : [];
      }),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  });

  const categories: StoryCategory[] = (catRes.data ?? []).map((c) => {
    const catStories = stories.filter((s) => s.categoryId === c.id);
    return {
      id: c.id,
      name: c.name,
      slug: c.slug,
      coverImageUrl: c.cover_image_url ?? "",
      description: c.description ?? "",
      sortOrder: c.sort_order ?? 0,
      status: c.status,
      startsAt: c.starts_at,
      endsAt: c.ends_at,
      stories: catStories,
      storyCount: catStories.length,
      createdAt: c.created_at,
      updatedAt: c.updated_at,
    };
  });

  const reels: ShoppableReel[] = (reelRes.data ?? []).map((r) => {
    const links = Array.isArray(r.reel_products) ? [...r.reel_products] : [];
    links.sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    const productIds = links.map((l: any) => l.product_id as string);
    return {
      id: r.id,
      title: r.title,
      description: r.description ?? "",
      videoUrl: r.video_url,
      thumbnailUrl: r.thumbnail_url ?? "",
      categoryId: r.category_id ?? null,
      categoryName: r.category_id ? (categoryNameById.get(r.category_id) ?? "") : "",
      durationSeconds: r.duration_seconds ?? null,
      featured: Boolean(r.featured),
      showOnHomepage: Boolean(r.show_on_homepage),
      sortOrder: r.sort_order ?? 0,
      status: r.status,
      startsAt: r.starts_at,
      endsAt: r.ends_at,
      productIds,
      products: productIds.flatMap((id) => {
        const p = productById.get(id);
        return p ? [p] : [];
      }),
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  });

  return {
    settings: mapSettingsRow(settingsRes.data),
    categories,
    stories,
    reels,
    availableProducts,
    backendStatus: {
      configured: true,
      schemaReady: true,
      authenticated: true,
      isAdmin: true,
      message: "Connected to Supabase.",
    },
  };
}
