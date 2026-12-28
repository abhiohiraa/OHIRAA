-- =============================================================================
-- Migration: OHIRAA Production Product Management System
-- Safe, additive, and idempotent. Does not drop or reset existing data.
-- Includes:
--   - admin_users authorization & public.is_admin() helper
--   - categories & subcategories (if not already created by filter migration)
--   - collections & product_collections
--   - products, product_categories, product_media, product_variants
--   - product_slug_redirects (301 redirect support for changed URLs)
--   - inventory_adjustments audit log
--   - transactional RPC public.save_product_atomic(jsonb)
--   - Supabase Storage bucket "product-media" + strict RLS policies
--   - safe idempotent seed of existing OHIRAA categories/subcategories/collections
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Shared updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 1. Authorized Admin Staff Registry
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'editor' CHECK (role IN ('owner', 'manager', 'editor')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_admin_users_updated_at ON public.admin_users;
CREATE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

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

-- 2. Categories & Subcategories (compatible with dynamic filter migration)
CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.subcategories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  slug text NOT NULL,
  name text NOT NULL,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (category_id, slug)
);

-- 3. Collections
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

DROP TRIGGER IF EXISTS trg_collections_updated_at ON public.collections;
CREATE TRIGGER trg_collections_updated_at
  BEFORE UPDATE ON public.collections
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. Products
CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text NOT NULL DEFAULT '',
  short_description text NOT NULL DEFAULT '',
  description_html text NOT NULL DEFAULT '',
  product_type text NOT NULL DEFAULT '',
  vendor text NOT NULL DEFAULT 'OHIRAA',
  jewellery_type text NULL CHECK (
    jewellery_type IS NULL OR jewellery_type IN (
      'ring', 'necklace', 'bracelet', 'earring', 'watch', 'brooch', 'cufflinks', 'shirt-studs'
    )
  ),
  primary_category_id uuid NULL REFERENCES public.categories(id) ON DELETE SET NULL,
  primary_subcategory_id uuid NULL REFERENCES public.subcategories(id) ON DELETE SET NULL,
  base_sku text NOT NULL DEFAULT '',
  barcode text NOT NULL DEFAULT '',
  price_minor bigint NOT NULL DEFAULT 0 CHECK (price_minor >= 0),
  compare_at_price_minor bigint NULL CHECK (compare_at_price_minor IS NULL OR compare_at_price_minor >= 0),
  cost_minor bigint NULL CHECK (cost_minor IS NULL OR cost_minor >= 0),
  currency text NOT NULL DEFAULT 'USD',
  taxable boolean NOT NULL DEFAULT true,
  track_inventory boolean NOT NULL DEFAULT false,
  inventory_quantity integer NOT NULL DEFAULT 0 CHECK (inventory_quantity >= 0),
  continue_selling boolean NOT NULL DEFAULT false,
  low_stock_threshold integer NOT NULL DEFAULT 5 CHECK (low_stock_threshold >= 0),
  inventory_location text NOT NULL DEFAULT 'Primary Studio',
  has_diamonds boolean NOT NULL DEFAULT false,
  specifications jsonb NOT NULL DEFAULT '{}'::jsonb,
  variant_options jsonb NOT NULL DEFAULT '{}'::jsonb,
  tags text[] NOT NULL DEFAULT '{}'::text[],
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'archived')),
  online_store_published boolean NOT NULL DEFAULT false,
  seo_title text NOT NULL DEFAULT '',
  meta_description text NOT NULL DEFAULT '',
  published_at timestamptz NULL,
  created_by uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_status_pub ON public.products(status, online_store_published);
CREATE INDEX IF NOT EXISTS idx_products_primary_cat ON public.products(primary_category_id, primary_subcategory_id);
CREATE INDEX IF NOT EXISTS idx_products_tags ON public.products USING gin(tags);
CREATE INDEX IF NOT EXISTS idx_products_updated_at ON public.products(updated_at DESC);

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Additional Categories Join
CREATE TABLE IF NOT EXISTS public.product_categories (
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  PRIMARY KEY (product_id, category_id)
);

-- 6. Collections Join (multiple collections per product without duplicating products)
CREATE TABLE IF NOT EXISTS public.product_collections (
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  collection_id uuid NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
  display_order integer NOT NULL DEFAULT 0,
  PRIMARY KEY (product_id, collection_id)
);

CREATE INDEX IF NOT EXISTS idx_product_collections_collection ON public.product_collections(collection_id);

-- 7. Product Media (images & videos, plus optional variant-specific mapping)
CREATE TABLE IF NOT EXISTS public.product_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  storage_path text NULL,
  public_url text NOT NULL,
  alt_text text NOT NULL DEFAULT '',
  kind text NOT NULL DEFAULT 'image' CHECK (kind IN ('image', 'video')),
  mime_type text NULL,
  byte_size integer NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_featured boolean NOT NULL DEFAULT false,
  variant_option_key text NULL,
  variant_option_value text NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_product_media_product ON public.product_media(product_id, sort_order);

-- 8. Product Variants
CREATE TABLE IF NOT EXISTS public.product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  combination_key text NOT NULL,
  options jsonb NOT NULL DEFAULT '{}'::jsonb,
  sku text NOT NULL,
  barcode text NOT NULL DEFAULT '',
  price_minor bigint NOT NULL DEFAULT 0 CHECK (price_minor >= 0),
  compare_at_price_minor bigint NULL CHECK (compare_at_price_minor IS NULL OR compare_at_price_minor >= 0),
  cost_minor bigint NULL CHECK (cost_minor IS NULL OR cost_minor >= 0),
  track_inventory boolean NOT NULL DEFAULT false,
  inventory_quantity integer NOT NULL DEFAULT 0 CHECK (inventory_quantity >= 0),
  continue_selling boolean NOT NULL DEFAULT false,
  low_stock_threshold integer NOT NULL DEFAULT 5 CHECK (low_stock_threshold >= 0),
  gross_weight numeric(12, 6) NULL CHECK (gross_weight IS NULL OR gross_weight >= 0),
  net_metal_weight numeric(12, 6) NULL CHECK (net_metal_weight IS NULL OR net_metal_weight >= 0),
  diamond_weight numeric(12, 6) NULL CHECK (diamond_weight IS NULL OR diamond_weight >= 0),
  diamond_count integer NULL CHECK (diamond_count IS NULL OR diamond_count >= 0),
  making_charges_minor bigint NULL CHECK (making_charges_minor IS NULL OR making_charges_minor >= 0),
  other_charges_minor bigint NULL CHECK (other_charges_minor IS NULL OR other_charges_minor >= 0),
  image_url text NULL,
  enabled boolean NOT NULL DEFAULT true,
  order_references integer NOT NULL DEFAULT 0,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, combination_key)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_product_variants_sku_unique
  ON public.product_variants (lower(sku))
  WHERE sku <> '';

CREATE INDEX IF NOT EXISTS idx_product_variants_product ON public.product_variants(product_id, sort_order);

DROP TRIGGER IF EXISTS trg_product_variants_updated_at ON public.product_variants;
CREATE TRIGGER trg_product_variants_updated_at
  BEFORE UPDATE ON public.product_variants
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 9. Permanent Redirects for Published Slug Changes
CREATE TABLE IF NOT EXISTS public.product_slug_redirects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  old_slug text NOT NULL UNIQUE,
  new_slug text NOT NULL,
  product_id uuid NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 10. Inventory Adjustments Audit Log
CREATE TABLE IF NOT EXISTS public.inventory_adjustments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id uuid NULL REFERENCES public.product_variants(id) ON DELETE SET NULL,
  previous_qty integer NOT NULL,
  new_qty integer NOT NULL,
  delta integer NOT NULL,
  reason text NOT NULL DEFAULT 'admin_update',
  changed_by uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- =============================================================================
-- Row Level Security (strict public read / admin-only write)
-- =============================================================================
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subcategories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_slug_redirects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_adjustments ENABLE ROW LEVEL SECURITY;

-- Admin Users policies
DROP POLICY IF EXISTS "Admins can view admin registry" ON public.admin_users;
CREATE POLICY "Admins can view admin registry" ON public.admin_users
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

-- Categories & Subcategories
DROP POLICY IF EXISTS "Public read categories" ON public.categories;
CREATE POLICY "Public read categories" ON public.categories FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins manage categories" ON public.categories;
CREATE POLICY "Admins manage categories" ON public.categories
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read subcategories" ON public.subcategories;
CREATE POLICY "Public read subcategories" ON public.subcategories FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins manage subcategories" ON public.subcategories;
CREATE POLICY "Admins manage subcategories" ON public.subcategories
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Collections
DROP POLICY IF EXISTS "Public read active collections" ON public.collections;
CREATE POLICY "Public read active collections" ON public.collections
  FOR SELECT USING (status = 'active' AND is_visible = true OR public.is_admin());
DROP POLICY IF EXISTS "Admins manage collections" ON public.collections;
CREATE POLICY "Admins manage collections" ON public.collections
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Products (drafts & archived are strictly hidden from public)
DROP POLICY IF EXISTS "Public read published products" ON public.products;
CREATE POLICY "Public read published products" ON public.products
  FOR SELECT USING ((status = 'active' AND online_store_published = true) OR public.is_admin());
DROP POLICY IF EXISTS "Admins manage products" ON public.products;
CREATE POLICY "Admins manage products" ON public.products
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Product join tables & media & variants follow parent product visibility
DROP POLICY IF EXISTS "Public read product categories" ON public.product_categories;
CREATE POLICY "Public read product categories" ON public.product_categories
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id AND p.status = 'active' AND p.online_store_published = true
    )
  );
DROP POLICY IF EXISTS "Admins manage product categories" ON public.product_categories;
CREATE POLICY "Admins manage product categories" ON public.product_categories
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read product collections" ON public.product_collections;
CREATE POLICY "Public read product collections" ON public.product_collections
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id AND p.status = 'active' AND p.online_store_published = true
    )
  );
DROP POLICY IF EXISTS "Admins manage product collections" ON public.product_collections;
CREATE POLICY "Admins manage product collections" ON public.product_collections
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read product media" ON public.product_media;
CREATE POLICY "Public read product media" ON public.product_media
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id AND p.status = 'active' AND p.online_store_published = true
    )
  );
DROP POLICY IF EXISTS "Admins manage product media" ON public.product_media;
CREATE POLICY "Admins manage product media" ON public.product_media
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read product variants" ON public.product_variants;
CREATE POLICY "Public read product variants" ON public.product_variants
  FOR SELECT USING (
    public.is_admin() OR (
      enabled = true AND EXISTS (
        SELECT 1 FROM public.products p
        WHERE p.id = product_id AND p.status = 'active' AND p.online_store_published = true
      )
    )
  );
DROP POLICY IF EXISTS "Admins manage product variants" ON public.product_variants;
CREATE POLICY "Admins manage product variants" ON public.product_variants
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read slug redirects" ON public.product_slug_redirects;
CREATE POLICY "Public read slug redirects" ON public.product_slug_redirects FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins manage slug redirects" ON public.product_slug_redirects;
CREATE POLICY "Admins manage slug redirects" ON public.product_slug_redirects
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage inventory adjustments" ON public.inventory_adjustments;
CREATE POLICY "Admins manage inventory adjustments" ON public.inventory_adjustments
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- =============================================================================
-- Supabase Storage bucket "product-media" + policies
-- =============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-media',
  'product-media',
  true,
  15728640, -- 15 MB per file
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm', 'video/quicktime']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public read product media objects" ON storage.objects;
CREATE POLICY "Public read product media objects" ON storage.objects
  FOR SELECT USING (bucket_id = 'product-media');

DROP POLICY IF EXISTS "Admins upload product media objects" ON storage.objects;
CREATE POLICY "Admins upload product media objects" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'product-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admins update product media objects" ON storage.objects;
CREATE POLICY "Admins update product media objects" ON storage.objects
  FOR UPDATE USING (bucket_id = 'product-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admins delete product media objects" ON storage.objects;
CREATE POLICY "Admins delete product media objects" ON storage.objects
  FOR DELETE USING (bucket_id = 'product-media' AND public.is_admin());

-- =============================================================================
-- Transactional RPC: save_product_atomic
-- Atomically creates or updates a product, categories, collections, media,
-- variants, slug redirects, and inventory adjustment logs in a single transaction.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.save_product_atomic(p_payload jsonb)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_product_id uuid;
  v_existing_slug text;
  v_existing_status text;
  v_existing_qty integer;
  v_new_slug text;
  v_new_status text;
  v_new_pub boolean;
  v_new_qty integer;
  v_cat_id uuid;
  v_subcat_id uuid;
  v_item jsonb;
  v_idx integer := 0;
  v_seen_combos text[] := '{}'::text[];
  v_combo text;
  v_var_id uuid;
  v_prev_var_qty integer;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin access required' USING ERRCODE = '42501';
  END IF;

  v_new_slug := lower(trim(COALESCE(p_payload ->> 'slug', '')));
  IF v_new_slug = '' OR v_new_slug !~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' THEN
    RAISE EXCEPTION 'Invalid URL slug: %', v_new_slug USING ERRCODE = '22023';
  END IF;

  v_new_status := COALESCE(NULLIF(p_payload ->> 'status', ''), 'draft');
  IF v_new_status NOT IN ('draft', 'active', 'archived') THEN
    RAISE EXCEPTION 'Invalid status: %', v_new_status USING ERRCODE = '22023';
  END IF;
  v_new_pub := COALESCE((p_payload ->> 'online_store_published')::boolean, false);
  v_new_qty := GREATEST(0, COALESCE((p_payload ->> 'inventory_quantity')::integer, 0));

  -- Resolve category / subcategory IDs by slug or UUID
  IF NULLIF(p_payload ->> 'category_slug', '') IS NOT NULL THEN
    SELECT id INTO v_cat_id FROM public.categories WHERE slug = p_payload ->> 'category_slug' LIMIT 1;
  END IF;
  IF v_cat_id IS NOT NULL AND NULLIF(p_payload ->> 'subcategory_slug', '') IS NOT NULL THEN
    SELECT id INTO v_subcat_id FROM public.subcategories
    WHERE category_id = v_cat_id AND slug = p_payload ->> 'subcategory_slug' LIMIT 1;
  END IF;

  IF NULLIF(p_payload ->> 'id', '') IS NOT NULL THEN
    v_product_id := (p_payload ->> 'id')::uuid;
    SELECT slug, status, inventory_quantity
      INTO v_existing_slug, v_existing_status, v_existing_qty
      FROM public.products WHERE id = v_product_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Product not found: %', v_product_id USING ERRCODE = 'P0002';
    END IF;

    UPDATE public.products SET
      slug = v_new_slug,
      title = COALESCE(p_payload ->> 'title', ''),
      short_description = COALESCE(p_payload ->> 'short_description', ''),
      description_html = COALESCE(p_payload ->> 'description_html', ''),
      product_type = COALESCE(p_payload ->> 'product_type', ''),
      vendor = COALESCE(NULLIF(p_payload ->> 'vendor', ''), 'OHIRAA'),
      jewellery_type = NULLIF(p_payload ->> 'jewellery_type', ''),
      primary_category_id = v_cat_id,
      primary_subcategory_id = v_subcat_id,
      base_sku = COALESCE(p_payload ->> 'base_sku', ''),
      barcode = COALESCE(p_payload ->> 'barcode', ''),
      price_minor = COALESCE((p_payload ->> 'price_minor')::bigint, 0),
      compare_at_price_minor = NULLIF(p_payload ->> 'compare_at_price_minor', '')::bigint,
      cost_minor = NULLIF(p_payload ->> 'cost_minor', '')::bigint,
      currency = COALESCE(NULLIF(p_payload ->> 'currency', ''), 'USD'),
      taxable = COALESCE((p_payload ->> 'taxable')::boolean, true),
      track_inventory = COALESCE((p_payload ->> 'track_inventory')::boolean, false),
      inventory_quantity = v_new_qty,
      continue_selling = COALESCE((p_payload ->> 'continue_selling')::boolean, false),
      low_stock_threshold = GREATEST(0, COALESCE((p_payload ->> 'low_stock_threshold')::integer, 5)),
      inventory_location = COALESCE(NULLIF(p_payload ->> 'inventory_location', ''), 'Primary Studio'),
      has_diamonds = COALESCE((p_payload ->> 'has_diamonds')::boolean, false),
      specifications = COALESCE(p_payload -> 'specifications', '{}'::jsonb),
      variant_options = COALESCE(p_payload -> 'variant_options', '{}'::jsonb),
      tags = ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_payload -> 'tags', '[]'::jsonb))),
      status = v_new_status,
      online_store_published = v_new_pub,
      seo_title = COALESCE(p_payload ->> 'seo_title', ''),
      meta_description = COALESCE(p_payload ->> 'meta_description', ''),
      published_at = CASE
        WHEN v_new_status = 'active' AND v_new_pub THEN COALESCE(published_at, now())
        ELSE published_at
      END,
      updated_by = auth.uid()
    WHERE id = v_product_id;

    -- Record permanent redirect if a published product slug changed
    IF v_existing_slug IS DISTINCT FROM v_new_slug AND v_existing_status = 'active' THEN
      INSERT INTO public.product_slug_redirects (old_slug, new_slug, product_id)
      VALUES (v_existing_slug, v_new_slug, v_product_id)
      ON CONFLICT (old_slug) DO UPDATE SET new_slug = EXCLUDED.new_slug, product_id = EXCLUDED.product_id;
    END IF;

    IF v_existing_qty IS DISTINCT FROM v_new_qty THEN
      INSERT INTO public.inventory_adjustments (product_id, previous_qty, new_qty, delta, reason, changed_by)
      VALUES (v_product_id, v_existing_qty, v_new_qty, v_new_qty - v_existing_qty, 'product_edit', auth.uid());
    END IF;
  ELSE
    INSERT INTO public.products (
      slug, title, short_description, description_html, product_type, vendor, jewellery_type,
      primary_category_id, primary_subcategory_id, base_sku, barcode, price_minor, compare_at_price_minor,
      cost_minor, currency, taxable, track_inventory, inventory_quantity, continue_selling,
      low_stock_threshold, inventory_location, has_diamonds, specifications, variant_options, tags,
      status, online_store_published, seo_title, meta_description, published_at, created_by, updated_by
    ) VALUES (
      v_new_slug,
      COALESCE(p_payload ->> 'title', ''),
      COALESCE(p_payload ->> 'short_description', ''),
      COALESCE(p_payload ->> 'description_html', ''),
      COALESCE(p_payload ->> 'product_type', ''),
      COALESCE(NULLIF(p_payload ->> 'vendor', ''), 'OHIRAA'),
      NULLIF(p_payload ->> 'jewellery_type', ''),
      v_cat_id,
      v_subcat_id,
      COALESCE(p_payload ->> 'base_sku', ''),
      COALESCE(p_payload ->> 'barcode', ''),
      COALESCE((p_payload ->> 'price_minor')::bigint, 0),
      NULLIF(p_payload ->> 'compare_at_price_minor', '')::bigint,
      NULLIF(p_payload ->> 'cost_minor', '')::bigint,
      COALESCE(NULLIF(p_payload ->> 'currency', ''), 'USD'),
      COALESCE((p_payload ->> 'taxable')::boolean, true),
      COALESCE((p_payload ->> 'track_inventory')::boolean, false),
      v_new_qty,
      COALESCE((p_payload ->> 'continue_selling')::boolean, false),
      GREATEST(0, COALESCE((p_payload ->> 'low_stock_threshold')::integer, 5)),
      COALESCE(NULLIF(p_payload ->> 'inventory_location', ''), 'Primary Studio'),
      COALESCE((p_payload ->> 'has_diamonds')::boolean, false),
      COALESCE(p_payload -> 'specifications', '{}'::jsonb),
      COALESCE(p_payload -> 'variant_options', '{}'::jsonb),
      ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_payload -> 'tags', '[]'::jsonb))),
      v_new_status,
      v_new_pub,
      COALESCE(p_payload ->> 'seo_title', ''),
      COALESCE(p_payload ->> 'meta_description', ''),
      CASE WHEN v_new_status = 'active' AND v_new_pub THEN now() ELSE NULL END,
      auth.uid(),
      auth.uid()
    )
    RETURNING id INTO v_product_id;
  END IF;

  -- Sync additional categories
  DELETE FROM public.product_categories WHERE product_id = v_product_id;
  FOR v_item IN SELECT jsonb_array_elements(COALESCE(p_payload -> 'additional_category_slugs', '[]'::jsonb)) LOOP
    INSERT INTO public.product_categories (product_id, category_id)
    SELECT v_product_id, c.id FROM public.categories c WHERE c.slug = v_item #>> '{}'
    ON CONFLICT DO NOTHING;
  END LOOP;

  -- Sync collections
  DELETE FROM public.product_collections WHERE product_id = v_product_id;
  v_idx := 0;
  FOR v_item IN SELECT jsonb_array_elements(COALESCE(p_payload -> 'collection_slugs', '[]'::jsonb)) LOOP
    INSERT INTO public.product_collections (product_id, collection_id, display_order)
    SELECT v_product_id, col.id, v_idx FROM public.collections col WHERE col.slug = v_item #>> '{}'
    ON CONFLICT DO NOTHING;
    v_idx := v_idx + 1;
  END LOOP;

  -- Sync media
  DELETE FROM public.product_media WHERE product_id = v_product_id;
  v_idx := 0;
  FOR v_item IN SELECT jsonb_array_elements(COALESCE(p_payload -> 'media', '[]'::jsonb)) LOOP
    INSERT INTO public.product_media (
      product_id, storage_path, public_url, alt_text, kind, mime_type, byte_size,
      sort_order, is_featured, variant_option_key, variant_option_value
    ) VALUES (
      v_product_id,
      NULLIF(v_item ->> 'storage_path', ''),
      v_item ->> 'public_url',
      COALESCE(v_item ->> 'alt_text', ''),
      COALESCE(NULLIF(v_item ->> 'kind', ''), 'image'),
      NULLIF(v_item ->> 'mime_type', ''),
      NULLIF(v_item ->> 'byte_size', '')::integer,
      v_idx,
      COALESCE((v_item ->> 'is_featured')::boolean, v_idx = 0),
      NULLIF(v_item ->> 'variant_option_key', ''),
      NULLIF(v_item ->> 'variant_option_value', '')
    );
    v_idx := v_idx + 1;
  END LOOP;

  -- Upsert variants (never silently delete existing variants with order history)
  v_idx := 0;
  FOR v_item IN SELECT jsonb_array_elements(COALESCE(p_payload -> 'variants', '[]'::jsonb)) LOOP
    v_combo := v_item ->> 'combination_key';
    v_seen_combos := array_append(v_seen_combos, v_combo);
    v_prev_var_qty := NULL;

    SELECT id, inventory_quantity INTO v_var_id, v_prev_var_qty
    FROM public.product_variants
    WHERE product_id = v_product_id AND combination_key = v_combo;

    IF v_var_id IS NOT NULL THEN
      UPDATE public.product_variants SET
        options = COALESCE(v_item -> 'options', '{}'::jsonb),
        sku = COALESCE(v_item ->> 'sku', ''),
        barcode = COALESCE(v_item ->> 'barcode', ''),
        price_minor = COALESCE((v_item ->> 'price_minor')::bigint, 0),
        compare_at_price_minor = NULLIF(v_item ->> 'compare_at_price_minor', '')::bigint,
        cost_minor = NULLIF(v_item ->> 'cost_minor', '')::bigint,
        track_inventory = COALESCE((v_item ->> 'track_inventory')::boolean, false),
        inventory_quantity = GREATEST(0, COALESCE((v_item ->> 'inventory_quantity')::integer, 0)),
        continue_selling = COALESCE((v_item ->> 'continue_selling')::boolean, false),
        low_stock_threshold = GREATEST(0, COALESCE((v_item ->> 'low_stock_threshold')::integer, 5)),
        gross_weight = NULLIF(v_item ->> 'gross_weight', '')::numeric,
        net_metal_weight = NULLIF(v_item ->> 'net_metal_weight', '')::numeric,
        diamond_weight = NULLIF(v_item ->> 'diamond_weight', '')::numeric,
        diamond_count = NULLIF(v_item ->> 'diamond_count', '')::integer,
        making_charges_minor = NULLIF(v_item ->> 'making_charges_minor', '')::bigint,
        other_charges_minor = NULLIF(v_item ->> 'other_charges_minor', '')::bigint,
        image_url = NULLIF(v_item ->> 'image_url', ''),
        enabled = COALESCE((v_item ->> 'enabled')::boolean, true),
        sort_order = v_idx
      WHERE id = v_var_id;

      IF v_prev_var_qty IS DISTINCT FROM GREATEST(0, COALESCE((v_item ->> 'inventory_quantity')::integer, 0)) THEN
        INSERT INTO public.inventory_adjustments (product_id, variant_id, previous_qty, new_qty, delta, reason, changed_by)
        VALUES (
          v_product_id, v_var_id, v_prev_var_qty,
          GREATEST(0, COALESCE((v_item ->> 'inventory_quantity')::integer, 0)),
          GREATEST(0, COALESCE((v_item ->> 'inventory_quantity')::integer, 0)) - v_prev_var_qty,
          'variant_edit', auth.uid()
        );
      END IF;
    ELSE
      INSERT INTO public.product_variants (
        product_id, combination_key, options, sku, barcode, price_minor, compare_at_price_minor,
        cost_minor, track_inventory, inventory_quantity, continue_selling, low_stock_threshold,
        gross_weight, net_metal_weight, diamond_weight, diamond_count, making_charges_minor,
        other_charges_minor, image_url, enabled, sort_order
      ) VALUES (
        v_product_id,
        v_combo,
        COALESCE(v_item -> 'options', '{}'::jsonb),
        COALESCE(v_item ->> 'sku', ''),
        COALESCE(v_item ->> 'barcode', ''),
        COALESCE((v_item ->> 'price_minor')::bigint, 0),
        NULLIF(v_item ->> 'compare_at_price_minor', '')::bigint,
        NULLIF(v_item ->> 'cost_minor', '')::bigint,
        COALESCE((v_item ->> 'track_inventory')::boolean, false),
        GREATEST(0, COALESCE((v_item ->> 'inventory_quantity')::integer, 0)),
        COALESCE((v_item ->> 'continue_selling')::boolean, false),
        GREATEST(0, COALESCE((v_item ->> 'low_stock_threshold')::integer, 5)),
        NULLIF(v_item ->> 'gross_weight', '')::numeric,
        NULLIF(v_item ->> 'net_metal_weight', '')::numeric,
        NULLIF(v_item ->> 'diamond_weight', '')::numeric,
        NULLIF(v_item ->> 'diamond_count', '')::integer,
        NULLIF(v_item ->> 'making_charges_minor', '')::bigint,
        NULLIF(v_item ->> 'other_charges_minor', '')::bigint,
        NULLIF(v_item ->> 'image_url', ''),
        COALESCE((v_item ->> 'enabled')::boolean, true),
        v_idx
      );
    END IF;
    v_idx := v_idx + 1;
  END LOOP;

  -- Disable removed variants that have order references; delete unreferenced removed variants
  UPDATE public.product_variants
  SET enabled = false
  WHERE product_id = v_product_id
    AND NOT (combination_key = ANY(v_seen_combos))
    AND order_references > 0;

  DELETE FROM public.product_variants
  WHERE product_id = v_product_id
    AND NOT (combination_key = ANY(v_seen_combos))
    AND order_references = 0;

  RETURN v_product_id;
END;
$$;

REVOKE ALL ON FUNCTION public.save_product_atomic(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.save_product_atomic(jsonb) TO authenticated;

-- =============================================================================
-- Safe idempotent seed: categories, subcategories, collections
-- =============================================================================
INSERT INTO public.categories (slug, name, display_order) VALUES
  ('rings', 'Rings', 1),
  ('necklaces', 'Necklaces', 2),
  ('bracelets', 'Bracelets', 3),
  ('earrings', 'Earrings', 4),
  ('for-him', 'For Him', 5)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.subcategories (category_id, slug, name, display_order)
SELECT c.id, v.slug, v.name, v.ord
FROM public.categories c
JOIN (VALUES
  ('rings', 'solitaire-rings', 'Solitaire Rings', 1),
  ('rings', 'eternity-bands', 'Eternity Bands', 2),
  ('rings', 'fashion-rings', 'Fashion Rings', 3),
  ('rings', 'toi-et-moi-rings', 'Toi et Moi Rings', 4),
  ('rings', 'cocktail-rings', 'Cocktail Rings', 5),
  ('necklaces', 'tennis-necklaces', 'Tennis Necklaces', 1),
  ('necklaces', 'layered-necklaces', 'Layered Necklaces', 2),
  ('necklaces', 'solitaire-pendant-necklaces', 'Solitaire Pendant Necklaces', 3),
  ('necklaces', 'initial-pendant-necklaces', 'Initial Pendant Necklaces', 4),
  ('necklaces', 'statement-necklaces', 'Statement Necklaces', 5),
  ('necklaces', 'choker-collar-necklaces', 'Choker & Collar Necklaces', 6),
  ('necklaces', 'pearl-necklaces', 'Pearl Necklaces', 7),
  ('necklaces', 'mangalsutra', 'Mangalsutra', 8),
  ('bracelets', 'tennis-bracelets', 'Tennis Bracelets', 1),
  ('bracelets', 'cuff-bracelets-bangles', 'Cuff Bracelet / Bangles', 2),
  ('bracelets', 'chain-bracelets', 'Chain Bracelets', 3),
  ('bracelets', 'charm-bracelets', 'Charm Bracelets', 4),
  ('earrings', 'stud-earrings', 'Stud Earrings', 1),
  ('earrings', 'hoops-huggies-earrings', 'Hoops & Huggies Earrings', 2),
  ('earrings', 'drop-dangle-earrings', 'Drop & Dangle Earrings', 3),
  ('earrings', 'cocktail-statement-earrings', 'Cocktail & Statement Earrings', 4),
  ('for-him', 'rings', 'Rings', 1),
  ('for-him', 'chains-pendants', 'Chains & Pendants', 2),
  ('for-him', 'bracelets', 'Bracelets', 3),
  ('for-him', 'watches', 'Watches', 4),
  ('for-him', 'brooches', 'Brooches', 5),
  ('for-him', 'cufflinks', 'Cufflinks', 6),
  ('for-him', 'shirt-studs-pins', 'Shirt Studs & Pins', 7)
) AS v(cat_slug, slug, name, ord) ON c.slug = v.cat_slug
ON CONFLICT (category_id, slug) DO NOTHING;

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

-- NOTE: After running this migration, grant your first admin user access with:
-- INSERT INTO public.admin_users (user_id, email, role)
-- SELECT id, email, 'owner' FROM auth.users WHERE email = 'your-admin@example.com'
-- ON CONFLICT (user_id) DO UPDATE SET role = 'owner', is_active = true;
