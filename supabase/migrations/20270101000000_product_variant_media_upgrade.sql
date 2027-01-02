-- =============================================================================
-- Migration: OHIRAA Product Variant, Colour-Specific Media & Shipping Upgrade
-- Safe, additive, and idempotent. Does NOT drop or reset any existing data.
-- Compatible with existing products and the current save_product_atomic(jsonb) RPC.
-- =============================================================================

-- 1. Optional direct variant_id reference + fast colour/variant lookup index on product_media
ALTER TABLE public.product_media
  ADD COLUMN IF NOT EXISTS variant_id uuid NULL REFERENCES public.product_variants(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_product_media_option_lookup
  ON public.product_media (product_id, variant_option_key, variant_option_value, sort_order);

CREATE INDEX IF NOT EXISTS idx_product_media_variant_id
  ON public.product_media (variant_id)
  WHERE variant_id IS NOT NULL;

-- 2. Optional shipping columns on products and product_variants
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS requires_shipping boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS shipping_weight numeric(12, 4) NULL CHECK (shipping_weight IS NULL OR shipping_weight >= 0),
  ADD COLUMN IF NOT EXISTS weight_unit text NOT NULL DEFAULT 'g' CHECK (weight_unit IN ('g', 'kg', 'oz', 'lb')),
  ADD COLUMN IF NOT EXISTS shipping_dimensions jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.product_variants
  ADD COLUMN IF NOT EXISTS requires_shipping boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS weight_unit text NOT NULL DEFAULT 'g' CHECK (weight_unit IN ('g', 'kg', 'oz', 'lb'));

-- 3. Optional normalized product_options & product_option_values tables
--    (useful for relational queries, reporting, and future integrations)
CREATE TABLE IF NOT EXISTS public.product_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  option_key text NOT NULL,
  name text NOT NULL,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, option_key)
);

CREATE TABLE IF NOT EXISTS public.product_option_values (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  option_id uuid NOT NULL REFERENCES public.product_options(id) ON DELETE CASCADE,
  value text NOT NULL,
  position integer NOT NULL DEFAULT 0,
  swatch_hex text NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (option_id, value)
);

CREATE INDEX IF NOT EXISTS idx_product_options_product ON public.product_options(product_id, position);
CREATE INDEX IF NOT EXISTS idx_product_option_values_option ON public.product_option_values(option_id, position);

DROP TRIGGER IF EXISTS trg_product_options_updated_at ON public.product_options;
CREATE TRIGGER trg_product_options_updated_at
  BEFORE UPDATE ON public.product_options
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Row Level Security mirroring product visibility
ALTER TABLE public.product_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_option_values ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read product options" ON public.product_options;
CREATE POLICY "Public read product options" ON public.product_options
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id AND p.status = 'active' AND p.online_store_published = true
    )
  );

DROP POLICY IF EXISTS "Admins manage product options" ON public.product_options;
CREATE POLICY "Admins manage product options" ON public.product_options
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read product option values" ON public.product_option_values;
CREATE POLICY "Public read product option values" ON public.product_option_values
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1
      FROM public.product_options po
      JOIN public.products p ON p.id = po.product_id
      WHERE po.id = option_id AND p.status = 'active' AND p.online_store_published = true
    )
  );

DROP POLICY IF EXISTS "Admins manage product option values" ON public.product_option_values;
CREATE POLICY "Admins manage product option values" ON public.product_option_values
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 4. Update save_product_atomic safely (backward-compatible defaults for shipping & options)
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
  v_opt_val jsonb;
  v_opt_id uuid;
  v_idx integer := 0;
  v_val_idx integer := 0;
  v_seen_combos text[] := '{}'::text[];
  v_seen_opt_keys text[] := '{}'::text[];
  v_combo text;
  v_var_id uuid;
  v_prev_var_qty integer;
  v_weight_unit text;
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
  v_weight_unit := CASE
    WHEN (p_payload ->> 'weight_unit') IN ('g', 'kg', 'oz', 'lb') THEN (p_payload ->> 'weight_unit')
    ELSE 'g'
  END;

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
      requires_shipping = COALESCE((p_payload ->> 'requires_shipping')::boolean, true),
      shipping_weight = NULLIF(p_payload ->> 'shipping_weight', '')::numeric,
      weight_unit = v_weight_unit,
      shipping_dimensions = COALESCE(p_payload -> 'shipping_dimensions', '{}'::jsonb),
      published_at = CASE
        WHEN v_new_status = 'active' AND v_new_pub THEN COALESCE(published_at, now())
        ELSE published_at
      END,
      updated_by = auth.uid()
    WHERE id = v_product_id;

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
      status, online_store_published, seo_title, meta_description,
      requires_shipping, shipping_weight, weight_unit, shipping_dimensions,
      published_at, created_by, updated_by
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
      COALESCE((p_payload ->> 'requires_shipping')::boolean, true),
      NULLIF(p_payload ->> 'shipping_weight', '')::numeric,
      v_weight_unit,
      COALESCE(p_payload -> 'shipping_dimensions', '{}'::jsonb),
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

  -- Sync normalized product_options / product_option_values when axes are provided
  IF jsonb_typeof(p_payload -> 'variant_options' -> 'axes') = 'array' THEN
    v_idx := 0;
    FOR v_item IN SELECT jsonb_array_elements(p_payload -> 'variant_options' -> 'axes') LOOP
      IF NULLIF(v_item ->> 'key', '') IS NOT NULL THEN
        v_seen_opt_keys := array_append(v_seen_opt_keys, v_item ->> 'key');
        INSERT INTO public.product_options (product_id, option_key, name, position)
        VALUES (
          v_product_id,
          v_item ->> 'key',
          COALESCE(NULLIF(v_item ->> 'label', ''), v_item ->> 'key'),
          v_idx
        )
        ON CONFLICT (product_id, option_key) DO UPDATE SET
          name = EXCLUDED.name,
          position = EXCLUDED.position
        RETURNING id INTO v_opt_id;

        DELETE FROM public.product_option_values WHERE option_id = v_opt_id;
        v_val_idx := 0;
        FOR v_opt_val IN SELECT jsonb_array_elements(COALESCE(v_item -> 'values', '[]'::jsonb)) LOOP
          INSERT INTO public.product_option_values (option_id, value, position)
          VALUES (v_opt_id, v_opt_val #>> '{}', v_val_idx)
          ON CONFLICT (option_id, value) DO UPDATE SET position = EXCLUDED.position;
          v_val_idx := v_val_idx + 1;
        END LOOP;
        v_idx := v_idx + 1;
      END IF;
    END LOOP;

    DELETE FROM public.product_options
    WHERE product_id = v_product_id
      AND NOT (option_key = ANY(v_seen_opt_keys));
  END IF;

  -- Upsert variants first so variant_id lookups work for media links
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
        requires_shipping = COALESCE((v_item ->> 'requires_shipping')::boolean, true),
        weight_unit = CASE WHEN (v_item ->> 'weight_unit') IN ('g', 'kg', 'oz', 'lb') THEN (v_item ->> 'weight_unit') ELSE v_weight_unit END,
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
        other_charges_minor, image_url, requires_shipping, weight_unit, enabled, sort_order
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
        COALESCE((v_item ->> 'requires_shipping')::boolean, true),
        CASE WHEN (v_item ->> 'weight_unit') IN ('g', 'kg', 'oz', 'lb') THEN (v_item ->> 'weight_unit') ELSE v_weight_unit END,
        COALESCE((v_item ->> 'enabled')::boolean, true),
        v_idx
      );
    END IF;
    v_idx := v_idx + 1;
  END LOOP;

  -- Sync media (linking variant_id automatically when variant_option_key = 'variant_key')
  DELETE FROM public.product_media WHERE product_id = v_product_id;
  v_idx := 0;
  FOR v_item IN SELECT jsonb_array_elements(COALESCE(p_payload -> 'media', '[]'::jsonb)) LOOP
    v_var_id := NULL;
    IF (v_item ->> 'variant_option_key') = 'variant_key' AND NULLIF(v_item ->> 'variant_option_value', '') IS NOT NULL THEN
      SELECT id INTO v_var_id
      FROM public.product_variants
      WHERE product_id = v_product_id
        AND combination_key = (v_item ->> 'variant_option_value')
      LIMIT 1;
    END IF;

    INSERT INTO public.product_media (
      product_id, variant_id, storage_path, public_url, alt_text, kind, mime_type, byte_size,
      sort_order, is_featured, variant_option_key, variant_option_value
    ) VALUES (
      v_product_id,
      v_var_id,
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
