-- Migration: Dynamic Category & Subcategory Filter System with Parent-Child Inheritance
-- Safe, additive, and idempotent. Does not alter or delete existing product records.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Main Categories
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Subcategories
CREATE TABLE IF NOT EXISTS subcategories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  slug text NOT NULL,
  name text NOT NULL,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (category_id, slug)
);

-- 3. Master Filter Attributes Registry
CREATE TABLE IF NOT EXISTS filter_attributes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  internal_key text NOT NULL UNIQUE,
  display_label text NOT NULL,
  data_type text NOT NULL CHECK (data_type IN ('enum', 'price_range', 'weight_range')),
  product_spec_key text NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Parent Category Filter Assignments (inherited automatically by child subcategories)
CREATE TABLE IF NOT EXISTS category_filter_attributes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  attribute_id uuid NOT NULL REFERENCES filter_attributes(id) ON DELETE CASCADE,
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (category_id, attribute_id)
);

-- 5. Subcategory-Specific Filter Assignments (ONLY additional child filters)
CREATE TABLE IF NOT EXISTS subcategory_filter_attributes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subcategory_id uuid NOT NULL REFERENCES subcategories(id) ON DELETE CASCADE,
  attribute_id uuid NOT NULL REFERENCES filter_attributes(id) ON DELETE CASCADE,
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (subcategory_id, attribute_id)
);

-- 6. Filter Options (supports category-specific and subcategory-specific option sets)
CREATE TABLE IF NOT EXISTS filter_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  attribute_id uuid NOT NULL REFERENCES filter_attributes(id) ON DELETE CASCADE,
  scope_type text NOT NULL CHECK (scope_type IN ('category', 'subcategory')),
  category_id uuid NULL REFERENCES categories(id) ON DELETE CASCADE,
  subcategory_id uuid NULL REFERENCES subcategories(id) ON DELETE CASCADE,
  value_slug text NOT NULL,
  display_label text NOT NULL,
  numeric_min numeric NULL,
  numeric_max numeric NULL,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_filter_options_unique_scope
  ON filter_options (
    attribute_id,
    scope_type,
    COALESCE(category_id, '00000000-0000-0000-0000-000000000000'::uuid),
    COALESCE(subcategory_id, '00000000-0000-0000-0000-000000000000'::uuid),
    value_slug
  );

-- 7. Product Attribute Values (connects actual products to filter attributes & options)
-- Note: add REFERENCES products(id) ON DELETE CASCADE once the storefront connects to a live products table.
CREATE TABLE IF NOT EXISTS product_attribute_values (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL,
  attribute_id uuid NOT NULL REFERENCES filter_attributes(id) ON DELETE CASCADE,
  option_id uuid NULL REFERENCES filter_options(id) ON DELETE SET NULL,
  value_text text NULL,
  value_numeric numeric NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Performance indexes for fast dynamic filtering
CREATE INDEX IF NOT EXISTS idx_subcategories_category ON subcategories(category_id);
CREATE INDEX IF NOT EXISTS idx_cat_filters_lookup ON category_filter_attributes(category_id, is_visible, display_order);
CREATE INDEX IF NOT EXISTS idx_subcat_filters_lookup ON subcategory_filter_attributes(subcategory_id, is_visible, display_order);
CREATE INDEX IF NOT EXISTS idx_filter_options_lookup ON filter_options(attribute_id, scope_type, category_id, subcategory_id, display_order);
CREATE INDEX IF NOT EXISTS idx_pav_product ON product_attribute_values(product_id);
CREATE INDEX IF NOT EXISTS idx_pav_attr_option ON product_attribute_values(attribute_id, option_id);
CREATE INDEX IF NOT EXISTS idx_pav_attr_numeric ON product_attribute_values(attribute_id, value_numeric) WHERE value_numeric IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_pav_attr_text ON product_attribute_values(attribute_id, lower(value_text)) WHERE value_text IS NOT NULL;

-- Row Level Security: public read on filter configuration; admin-only writes
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE subcategories ENABLE ROW LEVEL SECURITY;
ALTER TABLE filter_attributes ENABLE ROW LEVEL SECURITY;
ALTER TABLE category_filter_attributes ENABLE ROW LEVEL SECURITY;
ALTER TABLE subcategory_filter_attributes ENABLE ROW LEVEL SECURITY;
ALTER TABLE filter_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_attribute_values ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'categories',
    'subcategories',
    'filter_attributes',
    'category_filter_attributes',
    'subcategory_filter_attributes',
    'filter_options',
    'product_attribute_values'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I', 'public_read_' || t, t);
    EXECUTE format('CREATE POLICY %I ON %I FOR SELECT USING (true)', 'public_read_' || t, t);

    EXECUTE format('DROP POLICY IF EXISTS %I ON %I', 'admin_manage_' || t, t);
    EXECUTE format(
      'CREATE POLICY %I ON %I FOR ALL USING ((auth.jwt() -> ''app_metadata'' ->> ''role'') = ''admin'') WITH CHECK ((auth.jwt() -> ''app_metadata'' ->> ''role'') = ''admin'')',
      'admin_manage_' || t,
      t
    );
  END LOOP;
END $$;

-- Dynamic Inheritance Function:
-- Returns parent category filters + (when p_subcategory_slug is provided) subcategory-specific filters,
-- deduplicating any attribute already inherited from the parent category.
CREATE OR REPLACE FUNCTION get_effective_filters(
  p_category_slug text,
  p_subcategory_slug text DEFAULT NULL
)
RETURNS TABLE (
  attribute_key text,
  display_label text,
  data_type text,
  product_spec_key text,
  is_inherited boolean,
  source_scope text,
  display_order integer,
  options jsonb
)
LANGUAGE sql
STABLE
AS $$
  WITH target_category AS (
    SELECT id FROM categories WHERE slug = p_category_slug AND is_active = true
  ),
  target_subcategory AS (
    SELECT s.id
    FROM subcategories s
    JOIN target_category c ON c.id = s.category_id
    WHERE p_subcategory_slug IS NOT NULL AND s.slug = p_subcategory_slug AND s.is_active = true
  ),
  parent_filters AS (
    SELECT
      fa.id AS attribute_id,
      fa.internal_key,
      fa.display_label,
      fa.data_type,
      fa.product_spec_key,
      (p_subcategory_slug IS NOT NULL) AS is_inherited,
      'category'::text AS source_scope,
      CASE WHEN p_subcategory_slug IS NOT NULL THEN 1000 + cfa.display_order ELSE cfa.display_order END AS display_order,
      (
        SELECT COALESCE(jsonb_agg(
          jsonb_build_object(
            'value', fo.value_slug,
            'label', fo.display_label,
            'displayOrder', fo.display_order,
            'min', fo.numeric_min,
            'max', fo.numeric_max
          ) ORDER BY fo.display_order
        ), '[]'::jsonb)
        FROM filter_options fo
        WHERE fo.attribute_id = fa.id
          AND fo.scope_type = 'category'
          AND fo.category_id = c.id
          AND fo.is_active = true
      ) AS options
    FROM target_category c
    JOIN category_filter_attributes cfa ON cfa.category_id = c.id AND cfa.is_visible = true
    JOIN filter_attributes fa ON fa.id = cfa.attribute_id AND fa.is_active = true
  ),
  child_filters AS (
    SELECT
      fa.id AS attribute_id,
      fa.internal_key,
      fa.display_label,
      fa.data_type,
      fa.product_spec_key,
      false AS is_inherited,
      'subcategory'::text AS source_scope,
      sfa.display_order AS display_order,
      (
        SELECT COALESCE(jsonb_agg(
          jsonb_build_object(
            'value', fo.value_slug,
            'label', fo.display_label,
            'displayOrder', fo.display_order,
            'min', fo.numeric_min,
            'max', fo.numeric_max
          ) ORDER BY fo.display_order
        ), '[]'::jsonb)
        FROM filter_options fo
        WHERE fo.attribute_id = fa.id
          AND fo.scope_type = 'subcategory'
          AND fo.subcategory_id = s.id
          AND fo.is_active = true
      ) AS options
    FROM target_subcategory s
    JOIN subcategory_filter_attributes sfa ON sfa.subcategory_id = s.id AND sfa.is_visible = true
    JOIN filter_attributes fa ON fa.id = sfa.attribute_id AND fa.is_active = true
    WHERE fa.id NOT IN (SELECT attribute_id FROM parent_filters)
  )
  SELECT internal_key, display_label, data_type, product_spec_key, is_inherited, source_scope, display_order, options
  FROM parent_filters
  UNION ALL
  SELECT internal_key, display_label, data_type, product_spec_key, is_inherited, source_scope, display_order, options
  FROM child_filters
  ORDER BY display_order;
$$;
