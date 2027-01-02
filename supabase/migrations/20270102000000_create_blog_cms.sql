-- Durable OHIRAA blog posts. Existing static blog articles remain untouched.
CREATE TABLE IF NOT EXISTS public.blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  document jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_by uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  published_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS blog_posts_status_updated_idx ON public.blog_posts(status, updated_at DESC);
CREATE INDEX IF NOT EXISTS blog_posts_document_gin_idx ON public.blog_posts USING gin(document jsonb_path_ops);

CREATE TABLE IF NOT EXISTS public.blog_slug_redirects (
  old_slug text PRIMARY KEY,
  new_slug text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT blog_slug_redirects_not_self CHECK (old_slug <> new_slug)
);
ALTER TABLE public.blog_slug_redirects ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can resolve blog redirects" ON public.blog_slug_redirects;
CREATE POLICY "Public can resolve blog redirects" ON public.blog_slug_redirects FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins manage blog redirects" ON public.blog_slug_redirects;
CREATE POLICY "Admins manage blog redirects" ON public.blog_slug_redirects FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE TABLE IF NOT EXISTS public.blog_post_products (
  blog_post_id uuid NOT NULL REFERENCES public.blog_posts(id) ON DELETE CASCADE,
  block_id text NOT NULL,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 0,
  display_settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  PRIMARY KEY (blog_post_id, block_id, product_id)
);
CREATE INDEX IF NOT EXISTS blog_post_products_product_idx ON public.blog_post_products(product_id);

ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_post_products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Published blogs are public" ON public.blog_posts;
CREATE POLICY "Published blogs are public" ON public.blog_posts
  FOR SELECT USING (status = 'published');
DROP POLICY IF EXISTS "Admins manage blogs" ON public.blog_posts;
CREATE POLICY "Admins manage blogs" ON public.blog_posts
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Published blog products are public" ON public.blog_post_products;
CREATE POLICY "Published blog products are public" ON public.blog_post_products
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.blog_posts b WHERE b.id = blog_post_id AND b.status = 'published'));
DROP POLICY IF EXISTS "Admins manage blog products" ON public.blog_post_products;
CREATE POLICY "Admins manage blog products" ON public.blog_post_products
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP TRIGGER IF EXISTS trg_blog_posts_updated_at ON public.blog_posts;
CREATE TRIGGER trg_blog_posts_updated_at BEFORE UPDATE ON public.blog_posts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.blog_posts IS 'OHIRAA CMS authored blog posts; document is the versioned editor document.';
