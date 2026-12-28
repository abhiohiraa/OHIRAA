-- =============================================================================
-- Migration: OHIRAA Stories & Shoppable Reels (Watch & Buy)
-- Additive, idempotent, strict Row Level Security (RLS).
-- Depends on: public.products & public.is_admin() from product management migration.
-- Storage bucket: "stories-media" (stories/covers, stories/images, stories/videos,
--   reels/thumbnails, reels/videos).
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Story Categories (circular thumbnails on homepage)
CREATE TABLE IF NOT EXISTS public.story_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  cover_image_url text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  starts_at timestamptz NULL,
  ends_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_story_categories_pub
  ON public.story_categories(status, sort_order, starts_at, ends_at);

DROP TRIGGER IF EXISTS trg_story_categories_updated_at ON public.story_categories;
CREATE TRIGGER trg_story_categories_updated_at
  BEFORE UPDATE ON public.story_categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. Individual Stories inside Categories (Image or Video)
CREATE TABLE IF NOT EXISTS public.stories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.story_categories(id) ON DELETE CASCADE,
  title text NOT NULL,
  media_type text NOT NULL CHECK (media_type IN ('image', 'video')),
  media_url text NOT NULL,
  thumbnail_url text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  starts_at timestamptz NULL,
  ends_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_stories_cat_pub
  ON public.stories(category_id, status, sort_order, starts_at, ends_at);

DROP TRIGGER IF EXISTS trg_stories_updated_at ON public.stories;
CREATE TRIGGER trg_stories_updated_at
  BEFORE UPDATE ON public.stories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. Story ↔ Product Links
CREATE TABLE IF NOT EXISTS public.story_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id uuid NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (story_id, product_id)
);

CREATE INDEX IF NOT EXISTS idx_story_products_story ON public.story_products(story_id, sort_order);

-- 4. Watch & Buy Shoppable Reels
CREATE TABLE IF NOT EXISTS public.shoppable_reels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  video_url text NOT NULL,
  thumbnail_url text NOT NULL DEFAULT '',
  category_id uuid NULL REFERENCES public.story_categories(id) ON DELETE SET NULL,
  duration_seconds integer NULL CHECK (duration_seconds IS NULL OR duration_seconds >= 0),
  featured boolean NOT NULL DEFAULT false,
  show_on_homepage boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  starts_at timestamptz NULL,
  ends_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_shoppable_reels_home
  ON public.shoppable_reels(status, show_on_homepage, featured DESC, sort_order, starts_at, ends_at);

DROP TRIGGER IF EXISTS trg_shoppable_reels_updated_at ON public.shoppable_reels;
CREATE TRIGGER trg_shoppable_reels_updated_at
  BEFORE UPDATE ON public.shoppable_reels
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Reel ↔ Product Links
CREATE TABLE IF NOT EXISTS public.reel_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reel_id uuid NOT NULL REFERENCES public.shoppable_reels(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (reel_id, product_id)
);

CREATE INDEX IF NOT EXISTS idx_reel_products_reel ON public.reel_products(reel_id, sort_order);

-- 6. Homepage Stories & Watch & Buy Section Settings (singleton row id = 1)
CREATE TABLE IF NOT EXISTS public.homepage_story_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  enabled boolean NOT NULL DEFAULT true,
  stories_heading text NOT NULL DEFAULT 'Stories',
  reels_heading text NOT NULL DEFAULT 'Watch & Buy',
  subtitle text NOT NULL DEFAULT '',
  max_visible_reels integer NOT NULL DEFAULT 8 CHECK (max_visible_reels BETWEEN 1 AND 24),
  background_theme text NOT NULL DEFAULT 'white' CHECK (background_theme IN ('white', 'ivory', 'linen')),
  show_stories boolean NOT NULL DEFAULT true,
  show_reels boolean NOT NULL DEFAULT true,
  autoplay boolean NOT NULL DEFAULT true,
  show_controls boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_homepage_story_settings_updated_at ON public.homepage_story_settings;
CREATE TRIGGER trg_homepage_story_settings_updated_at
  BEFORE UPDATE ON public.homepage_story_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.homepage_story_settings (id) VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- Row Level Security (strict public read for active published content; admin-only writes)
-- =============================================================================
ALTER TABLE public.story_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.story_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shoppable_reels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reel_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_story_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active story categories" ON public.story_categories;
CREATE POLICY "Public read active story categories" ON public.story_categories
  FOR SELECT USING (
    public.is_admin() OR (
      status = 'published'
      AND (starts_at IS NULL OR starts_at <= now())
      AND (ends_at IS NULL OR ends_at >= now())
    )
  );
DROP POLICY IF EXISTS "Admins manage story categories" ON public.story_categories;
CREATE POLICY "Admins manage story categories" ON public.story_categories
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read active stories" ON public.stories;
CREATE POLICY "Public read active stories" ON public.stories
  FOR SELECT USING (
    public.is_admin() OR (
      status = 'published'
      AND (starts_at IS NULL OR starts_at <= now())
      AND (ends_at IS NULL OR ends_at >= now())
    )
  );
DROP POLICY IF EXISTS "Admins manage stories" ON public.stories;
CREATE POLICY "Admins manage stories" ON public.stories
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read story products" ON public.story_products;
CREATE POLICY "Public read story products" ON public.story_products
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.stories s
      WHERE s.id = story_id
        AND s.status = 'published'
        AND (s.starts_at IS NULL OR s.starts_at <= now())
        AND (s.ends_at IS NULL OR s.ends_at >= now())
    )
  );
DROP POLICY IF EXISTS "Admins manage story products" ON public.story_products;
CREATE POLICY "Admins manage story products" ON public.story_products
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read active reels" ON public.shoppable_reels;
CREATE POLICY "Public read active reels" ON public.shoppable_reels
  FOR SELECT USING (
    public.is_admin() OR (
      status = 'published'
      AND (starts_at IS NULL OR starts_at <= now())
      AND (ends_at IS NULL OR ends_at >= now())
    )
  );
DROP POLICY IF EXISTS "Admins manage reels" ON public.shoppable_reels;
CREATE POLICY "Admins manage reels" ON public.shoppable_reels
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read reel products" ON public.reel_products;
CREATE POLICY "Public read reel products" ON public.reel_products
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.shoppable_reels r
      WHERE r.id = reel_id
        AND r.status = 'published'
        AND (r.starts_at IS NULL OR r.starts_at <= now())
        AND (r.ends_at IS NULL OR r.ends_at >= now())
    )
  );
DROP POLICY IF EXISTS "Admins manage reel products" ON public.reel_products;
CREATE POLICY "Admins manage reel products" ON public.reel_products
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read story settings" ON public.homepage_story_settings;
CREATE POLICY "Public read story settings" ON public.homepage_story_settings
  FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins manage story settings" ON public.homepage_story_settings;
CREATE POLICY "Admins manage story settings" ON public.homepage_story_settings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- =============================================================================
-- Supabase Storage bucket "stories-media" (supports direct resumable/signed uploads)
-- Folders: stories/covers/, stories/images/, stories/videos/, reels/thumbnails/, reels/videos/
-- =============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'stories-media',
  'stories-media',
  true,
  52428800, -- 50 MB per video/image
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm', 'video/quicktime']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public read stories media objects" ON storage.objects;
CREATE POLICY "Public read stories media objects" ON storage.objects
  FOR SELECT USING (bucket_id = 'stories-media');

DROP POLICY IF EXISTS "Admins upload stories media objects" ON storage.objects;
CREATE POLICY "Admins upload stories media objects" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'stories-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admins update stories media objects" ON storage.objects;
CREATE POLICY "Admins update stories media objects" ON storage.objects
  FOR UPDATE USING (bucket_id = 'stories-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admins delete stories media objects" ON storage.objects;
CREATE POLICY "Admins delete stories media objects" ON storage.objects
  FOR DELETE USING (bucket_id = 'stories-media' AND public.is_admin());
