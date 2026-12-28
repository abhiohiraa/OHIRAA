# Database audit

**Unable to verify** — Live Supabase tables, data, migration history and indexes. No live database was queried. The declarations below are local migration evidence only. RLS review is outside the completed scope.

## Usage
- categories, subcategories and filter tables are partially implemented in local configuration in src/lib/filter-config.ts and src/lib/subcategory-routes.ts.
- product_attribute_values is declared without a product FK. Product records currently live in src/lib/collection-catalogs.ts.
- profiles and customer_addresses support account views in src/lib/account/server.ts and src/app/account.
- orders, order_items and order_status_events support account history views. Checkout does not create orders.
- wishlist_items is declared but storefront wishlist uses browser storage.
- jewellery_certificates, return_requests and service_requests have corresponding account views.
- policies, policy_sections and policy_versions are declared. Storefront policy content comes from src/lib/policies.ts.

No products, variants or inventory table creation was found in local migrations. docs/database-schema.md is a proposal.

## Local migration declarations

```sql
## 20261225000000_create_dynamic_filter_system.sql
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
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
CREATE TABLE IF NOT EXISTS category_filter_attributes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  attribute_id uuid NOT NULL REFERENCES filter_attributes(id) ON DELETE CASCADE,
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (category_id, attribute_id)
);
CREATE TABLE IF NOT EXISTS subcategory_filter_attributes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subcategory_id uuid NOT NULL REFERENCES subcategories(id) ON DELETE CASCADE,
  attribute_id uuid NOT NULL REFERENCES filter_attributes(id) ON DELETE CASCADE,
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (subcategory_id, attribute_id)
);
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
CREATE TABLE IF NOT EXISTS product_attribute_values (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL,
  attribute_id uuid NOT NULL REFERENCES filter_attributes(id) ON DELETE CASCADE,
  option_id uuid NULL REFERENCES filter_options(id) ON DELETE SET NULL,
  value_text text NULL,
  value_numeric numeric NULL,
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
CREATE INDEX IF NOT EXISTS idx_subcategories_category ON subcategories(category_id);
CREATE INDEX IF NOT EXISTS idx_cat_filters_lookup ON category_filter_attributes(category_id, is_visible, display_order);
CREATE INDEX IF NOT EXISTS idx_subcat_filters_lookup ON subcategory_filter_attributes(subcategory_id, is_visible, display_order);
CREATE INDEX IF NOT EXISTS idx_filter_options_lookup ON filter_options(attribute_id, scope_type, category_id, subcategory_id, display_order);
CREATE INDEX IF NOT EXISTS idx_pav_product ON product_attribute_values(product_id);
CREATE INDEX IF NOT EXISTS idx_pav_attr_option ON product_attribute_values(attribute_id, option_id);
CREATE INDEX IF NOT EXISTS idx_pav_attr_numeric ON product_attribute_values(attribute_id, value_numeric) WHERE value_numeric IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_pav_attr_text ON product_attribute_values(attribute_id, lower(value_text)) WHERE value_text IS NOT NULL;
## 20261225111500_create_customer_account_system.sql
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name text NOT NULL DEFAULT '',
  last_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text NULL,
  date_of_birth date NULL,
  marketing_consent boolean NOT NULL DEFAULT false,
  communication_preferences jsonb NOT NULL DEFAULT '{"email": true, "sms": false, "whatsapp": false}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.customer_addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  phone text NOT NULL,
  address_line_1 text NOT NULL,
  address_line_2 text NULL,
  city text NOT NULL,
  state text NOT NULL,
  postal_code text NOT NULL,
  country text NOT NULL DEFAULT 'India',
  address_type text NOT NULL DEFAULT 'home' CHECK (address_type IN ('home', 'work', 'other')),
  is_default_shipping boolean NOT NULL DEFAULT false,
  is_default_billing boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  order_number text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN (
    'pending',
    'confirmed',
    'processing',
    'shipped',
    'delivered',
    'cancelled',
    'return_requested',
    'returned',
    'refunded'
  )),
  currency text NOT NULL DEFAULT 'USD',
  subtotal_amount numeric(12,2) NOT NULL DEFAULT 0,
  discount_amount numeric(12,2) NOT NULL DEFAULT 0,
  shipping_amount numeric(12,2) NOT NULL DEFAULT 0,
  tax_amount numeric(12,2) NOT NULL DEFAULT 0,
  total_amount numeric(12,2) NOT NULL DEFAULT 0,
  payment_method_label text NULL,
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded', 'partially_refunded')),
  shipping_address jsonb NULL,
  billing_address jsonb NULL,
  tracking_carrier text NULL,
  tracking_number text NULL,
  tracking_url text NULL,
  invoice_path text NULL,
  estimated_delivery_date date NULL,
  delivered_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_slug text NOT NULL,
  product_name text NOT NULL,
  product_image text NOT NULL,
  variant_summary text NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price numeric(12,2) NOT NULL CHECK (unit_price >= 0),
  line_total numeric(12,2) NOT NULL CHECK (line_total >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.order_status_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  status text NOT NULL,
  note text NULL,
  occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.wishlist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_slug text NOT NULL,
  product_name text NOT NULL,
  product_price numeric(12,2) NOT NULL CHECK (product_price >= 0),
  product_image text NOT NULL,
  product_href text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, product_slug)
);
CREATE TABLE IF NOT EXISTS public.jewellery_certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
  order_item_id uuid NULL REFERENCES public.order_items(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  product_image text NULL,
  certificate_number text NOT NULL,
  certification_authority text NOT NULL,
  issue_date date NULL,
  document_path text NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.return_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
  request_type text NOT NULL CHECK (request_type IN ('return', 'exchange')),
  reason text NOT NULL,
  notes text NULL,
  status text NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'under_review', 'approved', 'declined', 'completed')),
  admin_note text NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.service_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  order_id uuid NULL REFERENCES public.orders(id) ON DELETE SET NULL,
  topic text NOT NULL CHECK (topic IN ('order_help', 'jewellery_enquiry', 'return_assistance', 'warranty_assistance', 'care_or_repair', 'other')),
  message text NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_customer_addresses_user ON public.customer_addresses(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_created ON public.orders(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_events_order ON public.order_status_events(order_id, occurred_at ASC);
CREATE INDEX IF NOT EXISTS idx_wishlist_user ON public.wishlist_items(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_certificates_user ON public.jewellery_certificates(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_return_requests_user ON public.return_requests(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_service_requests_user ON public.service_requests(user_id, created_at DESC);
## 20261225125500_create_policy_management_system.sql
CREATE TABLE IF NOT EXISTS public.policies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_type text NOT NULL,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  short_summary text NULL,
  full_content jsonb NOT NULL DEFAULT '[]'::jsonb,
  source_document text NOT NULL,
  source_section text NULL,
  source_version text NULL,
  approval_status text NOT NULL DEFAULT 'draft' CHECK (approval_status IN ('draft', 'pending_confirmation', 'approved', 'published')),
  published_at timestamptz NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.policy_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_id uuid NOT NULL REFERENCES public.policies(id) ON DELETE CASCADE,
  section_number text NULL,
  heading text NOT NULL,
  blocks jsonb NOT NULL DEFAULT '[]'::jsonb,
  display_order integer NOT NULL DEFAULT 0,
  source_section text NULL,
  approval_status text NOT NULL DEFAULT 'draft' CHECK (approval_status IN ('draft', 'pending_confirmation', 'approved', 'published')),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.policy_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_id uuid NOT NULL REFERENCES public.policies(id) ON DELETE CASCADE,
  version_number integer NOT NULL,
  title text NOT NULL,
  short_summary text NULL,
  full_content jsonb NOT NULL,
  approval_status text NOT NULL,
  changed_by uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  change_note text NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (policy_id, version_number)
);
CREATE INDEX IF NOT EXISTS idx_policies_slug_status ON public.policies(slug, approval_status);
CREATE INDEX IF NOT EXISTS idx_policy_sections_policy ON public.policy_sections(policy_id, display_order);
CREATE INDEX IF NOT EXISTS idx_policy_versions_policy ON public.policy_versions(policy_id, version_number DESC);

```

