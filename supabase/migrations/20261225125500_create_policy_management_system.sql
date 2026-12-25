-- Migration: OHIRAA Centralized Policy Management System (CMS + Draft/Publish + Version History)
-- Strict RLS: Public users may ONLY read published, approved policy records. Drafts are admin-only.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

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

ALTER TABLE public.policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policy_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policy_versions ENABLE ROW LEVEL SECURITY;

-- Public read ONLY published policies & sections (drafts remain strictly hidden!)
DROP POLICY IF EXISTS "public_read_published_policies" ON public.policies;
CREATE POLICY "public_read_published_policies" ON public.policies
  FOR SELECT USING (approval_status = 'published' OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "admin_manage_policies" ON public.policies;
CREATE POLICY "admin_manage_policies" ON public.policies
  FOR ALL USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "public_read_published_policy_sections" ON public.policy_sections;
CREATE POLICY "public_read_published_policy_sections" ON public.policy_sections
  FOR SELECT USING (
    (
      approval_status = 'published'
      AND EXISTS (SELECT 1 FROM public.policies p WHERE p.id = policy_id AND p.approval_status = 'published')
    )
    OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

DROP POLICY IF EXISTS "admin_manage_policy_sections" ON public.policy_sections;
CREATE POLICY "admin_manage_policy_sections" ON public.policy_sections
  FOR ALL USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "admin_manage_policy_versions" ON public.policy_versions;
CREATE POLICY "admin_manage_policy_versions" ON public.policy_versions
  FOR ALL USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
