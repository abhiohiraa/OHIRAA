-- =============================================================================
-- Migration: OHIRAA Collection Page SEO Content & Admin Management System
-- Safe, additive, self-contained, and idempotent. Does not drop or reset data.
--
-- Creates `public.collections` / `public.admin_users` / `public.is_admin()` if
-- they do not exist yet (e.g., if `20261228110000_create_product_management_system.sql`
-- has not been run), extends `public.collections` with SEO & editorial content
-- fields, and adds `public.collection_seo_published`, a trigger-synced public
-- snapshot table so anonymous users can strictly read ONLY published, enabled
-- SEO content while admins manage drafts in `public.collections`.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 0. Ensure shared prerequisites exist (safe if earlier migrations already ran)
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'editor' CHECK (role IN ('owner', 'manager', 'editor')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
      AND is_active = true
  );
$$;

DROP POLICY IF EXISTS "Admins can view admin registry" ON public.admin_users;
CREATE POLICY "Admins can view admin registry" ON public.admin_users
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

CREATE TABLE IF NOT EXISTS public.collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('draft', 'active', 'inactive')),
  is_visible boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active collections" ON public.collections;
CREATE POLICY "Public read active collections" ON public.collections
  FOR SELECT USING ((status = 'active' AND is_visible = true) OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage collections" ON public.collections;
CREATE POLICY "Admins manage collections" ON public.collections
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP TRIGGER IF EXISTS trg_collections_updated_at ON public.collections;
CREATE TRIGGER trg_collections_updated_at
  BEFORE UPDATE ON public.collections
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 1. Extend public.collections with SEO & editorial content fields
ALTER TABLE public.collections
  ADD COLUMN IF NOT EXISTS page_type text NOT NULL DEFAULT 'curated'
    CHECK (page_type IN ('main', 'subcategory', 'curated')),
  ADD COLUMN IF NOT EXISTS route_path text NULL,
  ADD COLUMN IF NOT EXISTS thumbnail_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS short_description text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS seo_content text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS content_sections jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS faq_items jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS related_collection_ids text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS seo_title text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS meta_description text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS canonical_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS og_image_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS robots_index boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS robots_follow boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS content_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS content_status text NOT NULL DEFAULT 'draft'
    CHECK (content_status IN ('draft', 'published')),
  ADD COLUMN IF NOT EXISTS read_more_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS published_at timestamptz NULL,
  ADD COLUMN IF NOT EXISTS updated_by uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_collections_route_path
  ON public.collections(route_path)
  WHERE route_path IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_collections_content_status
  ON public.collections(content_status, content_enabled);

-- 2. Public published snapshot table (prevents leaking draft SEO via anon PostgREST)
CREATE TABLE IF NOT EXISTS public.collection_seo_published (
  collection_id uuid PRIMARY KEY REFERENCES public.collections(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  route_path text NOT NULL UNIQUE,
  page_type text NOT NULL CHECK (page_type IN ('main', 'subcategory', 'curated')),
  title text NOT NULL,
  thumbnail_url text NOT NULL DEFAULT '',
  short_description text NOT NULL DEFAULT '',
  seo_content text NOT NULL DEFAULT '',
  content_sections jsonb NOT NULL DEFAULT '[]'::jsonb,
  faq_items jsonb NOT NULL DEFAULT '[]'::jsonb,
  related_collection_ids text[] NOT NULL DEFAULT '{}'::text[],
  seo_title text NOT NULL DEFAULT '',
  meta_description text NOT NULL DEFAULT '',
  canonical_url text NOT NULL DEFAULT '',
  og_image_url text NOT NULL DEFAULT '',
  robots_index boolean NOT NULL DEFAULT true,
  robots_follow boolean NOT NULL DEFAULT true,
  read_more_enabled boolean NOT NULL DEFAULT true,
  published_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_collection_seo_published_route
  ON public.collection_seo_published(route_path);

ALTER TABLE public.collection_seo_published ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read published collection SEO" ON public.collection_seo_published;
CREATE POLICY "Public read published collection SEO"
  ON public.collection_seo_published
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins manage published collection SEO" ON public.collection_seo_published;
CREATE POLICY "Admins manage published collection SEO"
  ON public.collection_seo_published
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 3. Trigger function to keep public.collection_seo_published strictly in sync
CREATE OR REPLACE FUNCTION public.sync_collection_seo_published()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    DELETE FROM public.collection_seo_published WHERE collection_id = OLD.id;
    RETURN OLD;
  END IF;

  IF NEW.route_path IS NOT NULL
     AND NEW.content_status = 'published'
     AND NEW.content_enabled = true
     AND NEW.status <> 'inactive' THEN
    INSERT INTO public.collection_seo_published (
      collection_id, slug, route_path, page_type, title, thumbnail_url,
      short_description, seo_content, content_sections, faq_items,
      related_collection_ids, seo_title, meta_description, canonical_url,
      og_image_url, robots_index, robots_follow, read_more_enabled,
      published_at, updated_at
    ) VALUES (
      NEW.id, NEW.slug, NEW.route_path, NEW.page_type, NEW.title, NEW.thumbnail_url,
      NEW.short_description, NEW.seo_content, NEW.content_sections, NEW.faq_items,
      NEW.related_collection_ids, NEW.seo_title, NEW.meta_description, NEW.canonical_url,
      NEW.og_image_url, NEW.robots_index, NEW.robots_follow, NEW.read_more_enabled,
      COALESCE(NEW.published_at, now()), now()
    )
    ON CONFLICT (collection_id) DO UPDATE SET
      slug = EXCLUDED.slug,
      route_path = EXCLUDED.route_path,
      page_type = EXCLUDED.page_type,
      title = EXCLUDED.title,
      thumbnail_url = EXCLUDED.thumbnail_url,
      short_description = EXCLUDED.short_description,
      seo_content = EXCLUDED.seo_content,
      content_sections = EXCLUDED.content_sections,
      faq_items = EXCLUDED.faq_items,
      related_collection_ids = EXCLUDED.related_collection_ids,
      seo_title = EXCLUDED.seo_title,
      meta_description = EXCLUDED.meta_description,
      canonical_url = EXCLUDED.canonical_url,
      og_image_url = EXCLUDED.og_image_url,
      robots_index = EXCLUDED.robots_index,
      robots_follow = EXCLUDED.robots_follow,
      read_more_enabled = EXCLUDED.read_more_enabled,
      published_at = EXCLUDED.published_at,
      updated_at = now();
  ELSE
    DELETE FROM public.collection_seo_published WHERE collection_id = NEW.id;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_collections_sync_seo_published ON public.collections;
CREATE TRIGGER trg_collections_sync_seo_published
  AFTER INSERT OR UPDATE OR DELETE ON public.collections
  FOR EACH ROW EXECUTE FUNCTION public.sync_collection_seo_published();

-- 4. Ensure main & curated collections exist, then backfill route_path/thumbnail
INSERT INTO public.collections (slug, title, description, display_order) VALUES
  ('best-sellers', 'Best Sellers', 'Most-loved OHIRAA fine jewellery pieces.', 1),
  ('special-offers', 'Special Offers', 'Curated discounted jewellery selections.', 2),
  ('bloom', 'BLOOM', 'Floral-inspired lab-grown diamond silhouettes.', 3),
  ('amore', 'AMORE', 'Sculptural 18K gold creations inspired by affection.', 4),
  ('grace', 'GRACE', 'Timeless solitaire and diamond tennis elegance.', 5),
  ('rings', 'Rings', 'OHIRAA Rings collection.', 6),
  ('necklaces', 'Necklaces', 'OHIRAA Necklaces collection.', 7),
  ('bracelets', 'Bracelets', 'OHIRAA Bracelets collection.', 8),
  ('earrings', 'Earrings', 'OHIRAA Earrings collection.', 9),
  ('for-him', 'For Him', 'OHIRAA For Him collection.', 10)
ON CONFLICT (slug) DO NOTHING;

UPDATE public.collections SET page_type = 'main', route_path = '/rings', thumbnail_url = COALESCE(NULLIF(thumbnail_url, ''), '/assets/categories/rings-poster.png') WHERE slug = 'rings' AND route_path IS NULL;
UPDATE public.collections SET page_type = 'main', route_path = '/necklaces', thumbnail_url = COALESCE(NULLIF(thumbnail_url, ''), '/assets/categories/necklaces-poster.png') WHERE slug = 'necklaces' AND route_path IS NULL;
UPDATE public.collections SET page_type = 'main', route_path = '/bracelets', thumbnail_url = COALESCE(NULLIF(thumbnail_url, ''), '/assets/categories/bracelets-poster.png') WHERE slug = 'bracelets' AND route_path IS NULL;
UPDATE public.collections SET page_type = 'main', route_path = '/earrings', thumbnail_url = COALESCE(NULLIF(thumbnail_url, ''), '/assets/categories/earrings-poster.png') WHERE slug = 'earrings' AND route_path IS NULL;
UPDATE public.collections SET page_type = 'main', route_path = '/for-him', thumbnail_url = COALESCE(NULLIF(thumbnail_url, ''), '/assets/categories/for-him-poster.png') WHERE slug = 'for-him' AND route_path IS NULL;
UPDATE public.collections SET page_type = 'curated', route_path = '/best-selling-jewelry', thumbnail_url = COALESCE(NULLIF(thumbnail_url, ''), '/assets/collections/best-selling-jewelry-image.png') WHERE slug = 'best-sellers' AND route_path IS NULL;
UPDATE public.collections SET page_type = 'curated', route_path = '/antique-old-cut-jewelry', thumbnail_url = COALESCE(NULLIF(thumbnail_url, ''), '/assets/collections/discount-banner-poster.jpg') WHERE slug = 'special-offers' AND route_path IS NULL;
UPDATE public.collections SET page_type = 'curated', route_path = '/lookbook/bloom/collection', thumbnail_url = COALESCE(NULLIF(thumbnail_url, ''), '/assets/lookbook/collection/image-1.png') WHERE slug = 'bloom' AND route_path IS NULL;
UPDATE public.collections SET page_type = 'curated', route_path = '/lookbook/amore/collection', thumbnail_url = COALESCE(NULLIF(thumbnail_url, ''), '/assets/lookbook/collection/image-3.png') WHERE slug = 'amore' AND route_path IS NULL;
UPDATE public.collections SET page_type = 'curated', route_path = '/lookbook/grace/collection', thumbnail_url = COALESCE(NULLIF(thumbnail_url, ''), '/assets/lookbook/collection/image-2.png') WHERE slug = 'grace' AND route_path IS NULL;

-- 5. Idempotently seed canonical subcategory rows (all start as draft — never auto-published)
INSERT INTO public.collections (slug, title, description, page_type, route_path, display_order, content_status)
VALUES
  ('rings-solitaire-rings', 'Solitaire Rings', 'Classic single-stone OHIRAA rings.', 'subcategory', '/rings/solitaire-rings', 101, 'draft'),
  ('rings-eternity-bands', 'Eternity Bands', 'Continuous diamond bands.', 'subcategory', '/rings/eternity-bands', 102, 'draft'),
  ('rings-fashion-rings', 'Fashion Rings', 'Sculptural contemporary fashion rings.', 'subcategory', '/rings/fashion-rings', 103, 'draft'),
  ('rings-toi-et-moi-rings', 'Toi Et Moi Rings', 'Dual-stone signature rings.', 'subcategory', '/rings/toi-et-moi-rings', 104, 'draft'),
  ('rings-cocktail-rings', 'Cocktail Rings', 'Statement cocktail rings.', 'subcategory', '/rings/cocktail-rings', 105, 'draft'),
  ('necklaces-tennis-necklaces', 'Tennis Necklaces', 'Articulated diamond tennis necklaces.', 'subcategory', '/necklaces/tennis-necklaces', 201, 'draft'),
  ('necklaces-layered-necklaces', 'Layered Necklaces', 'Multi-strand layered necklaces.', 'subcategory', '/necklaces/layered-necklaces', 202, 'draft'),
  ('necklaces-solitaire-pendant-necklaces', 'Solitaire Pendant Necklaces', 'Solitaire pendant necklaces.', 'subcategory', '/necklaces/solitaire-pendant-necklaces', 203, 'draft'),
  ('necklaces-initial-pendant-necklaces', 'Initial Pendant Necklaces', 'Initial pendant necklaces.', 'subcategory', '/necklaces/initial-pendant-necklaces', 204, 'draft'),
  ('necklaces-statement-necklaces', 'Statement Necklaces', 'Statement necklaces.', 'subcategory', '/necklaces/statement-necklaces', 205, 'draft'),
  ('necklaces-choker-and-collar-necklaces', 'Choker & Collar Necklaces', 'Choker and collar necklaces.', 'subcategory', '/necklaces/choker-and-collar-necklaces', 206, 'draft'),
  ('necklaces-pearl-necklaces', 'Pearl Necklaces', 'Pearl necklaces.', 'subcategory', '/necklaces/pearl-necklaces', 207, 'draft'),
  ('necklaces-mangalsutra', 'Mangalsutra', 'Modern diamond mangalsutras.', 'subcategory', '/necklaces/mangalsutra', 208, 'draft'),
  ('bracelets-tennis-bracelets', 'Tennis Bracelets', 'Diamond tennis bracelets.', 'subcategory', '/bracelets/tennis-bracelets', 301, 'draft'),
  ('bracelets-cuff-bracelet-bangles', 'Cuff Bracelet / Bangles', 'Cuff bracelets and bangles.', 'subcategory', '/bracelets/cuff-bracelet-bangles', 302, 'draft'),
  ('bracelets-chain-bracelets', 'Chain Bracelets', 'Fine link chain bracelets.', 'subcategory', '/bracelets/chain-bracelets', 303, 'draft'),
  ('bracelets-charm-bracelets', 'Charm Bracelets', 'Diamond charm bracelets.', 'subcategory', '/bracelets/charm-bracelets', 304, 'draft'),
  ('earrings-stud-earrings', 'Stud Earrings', 'Classic diamond stud earrings.', 'subcategory', '/earrings/stud-earrings', 401, 'draft'),
  ('earrings-hoops-huggies-earrings', 'Hoops & Huggies Earrings', 'Hoops and huggie earrings.', 'subcategory', '/earrings/hoops-huggies-earrings', 402, 'draft'),
  ('earrings-drop-dangle-earrings', 'Drop & Dangle Earrings', 'Drop and dangle earrings.', 'subcategory', '/earrings/drop-dangle-earrings', 403, 'draft'),
  ('earrings-cocktail-statement-earrings', 'Cocktail & Statement Earrings', 'Cocktail and statement earrings.', 'subcategory', '/earrings/cocktail-statement-earrings', 404, 'draft'),
  ('for-him-rings', 'Rings for Him', 'Men''s signet and band rings.', 'subcategory', '/for-him/rings', 501, 'draft'),
  ('for-him-chains-pendants', 'Chains & Pendants for Him', 'Men''s chains and pendants.', 'subcategory', '/for-him/chains-pendants', 502, 'draft'),
  ('for-him-bracelets', 'Bracelets for Him', 'Men''s link bracelets.', 'subcategory', '/for-him/bracelets', 503, 'draft'),
  ('for-him-watches', 'Watches for Him', 'Men''s fine dress watches.', 'subcategory', '/for-him/watches', 504, 'draft'),
  ('for-him-brooches', 'Brooches for Him', 'Men''s lapel brooches.', 'subcategory', '/for-him/brooches', 505, 'draft'),
  ('for-him-cufflinks', 'Cufflinks', 'Tailored cufflinks.', 'subcategory', '/for-him/cufflinks', 506, 'draft'),
  ('for-him-shirt-studs-pins', 'Shirt Studs & Pins', 'Formal shirt studs and pins.', 'subcategory', '/for-him/shirt-studs-pins', 507, 'draft')
ON CONFLICT (slug) DO NOTHING;

-- 6. Explicit table-level grants (RLS strictly enforces row access)
GRANT SELECT ON public.collection_seo_published TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.collection_seo_published TO authenticated;
GRANT SELECT ON public.collections TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.collections TO authenticated;
GRANT SELECT ON public.admin_users TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

COMMENT ON TABLE public.collection_seo_published IS
  'Trigger-synced public read model holding ONLY published, enabled collection SEO content.';
