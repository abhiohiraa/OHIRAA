-- Persistent storefront cart and checkout lifecycle records.
CREATE TABLE IF NOT EXISTS public.checkout_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_key uuid NOT NULL UNIQUE,
  checkout_number bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
  lifecycle text NOT NULL DEFAULT 'cart' CHECK (lifecycle IN ('cart','checkout')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','abandoned','expired','recovered')),
  payment_status text NOT NULL DEFAULT 'not_initiated' CHECK (payment_status IN ('not_initiated','pending','failed','cancelled','paid')),
  recovery_status text NOT NULL DEFAULT 'not_recovered' CHECK (recovery_status IN ('not_recovered','recovered','unavailable')),
  email_status text NOT NULL DEFAULT 'not_sent' CHECK (email_status IN ('not_sent','queued','sent','delivered','failed')),
  customer_name text,
  customer_email text,
  customer_phone text,
  country text,
  currency text NOT NULL DEFAULT 'USD',
  total numeric(12,2) NOT NULL DEFAULT 0 CHECK (total >= 0),
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  consent_marketing boolean NOT NULL DEFAULT false,
  last_activity_at timestamptz NOT NULL DEFAULT now(),
  abandoned_at timestamptz,
  recovered_at timestamptz,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (jsonb_typeof(items) = 'array')
);
CREATE INDEX IF NOT EXISTS checkout_sessions_status_activity_idx ON public.checkout_sessions(status, last_activity_at DESC);
CREATE INDEX IF NOT EXISTS checkout_sessions_created_idx ON public.checkout_sessions(created_at DESC);
CREATE INDEX IF NOT EXISTS checkout_sessions_email_idx ON public.checkout_sessions(lower(customer_email));
ALTER TABLE public.checkout_sessions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS checkout_admin_access ON public.checkout_sessions;
CREATE POLICY checkout_admin_access ON public.checkout_sessions FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- The browser can submit only its opaque session key and a bounded item snapshot.
-- It cannot read or enumerate records; only staff can query the table.
CREATE OR REPLACE FUNCTION public.upsert_checkout_session(
  p_session_key uuid, p_lifecycle text, p_items jsonb, p_total numeric,
  p_currency text DEFAULT 'USD', p_customer_name text DEFAULT NULL,
  p_customer_email text DEFAULT NULL, p_customer_phone text DEFAULT NULL,
  p_country text DEFAULT NULL, p_consent_marketing boolean DEFAULT false
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF p_session_key IS NULL OR p_lifecycle NOT IN ('cart','checkout')
     OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) > 100
     OR p_total < 0 OR p_total > 100000000 THEN
    RAISE EXCEPTION 'Invalid checkout session';
  END IF;
  INSERT INTO checkout_sessions(session_key,lifecycle,items,total,currency,customer_name,customer_email,customer_phone,country,consent_marketing,last_activity_at)
  VALUES (p_session_key,p_lifecycle,p_items,p_total,upper(left(coalesce(p_currency,'USD'),3)),nullif(left(trim(p_customer_name),120),''),nullif(left(trim(p_customer_email),254),''),nullif(left(trim(p_customer_phone),40),''),nullif(left(trim(p_country),100),''),coalesce(p_consent_marketing,false),now())
  ON CONFLICT(session_key) DO UPDATE SET
    lifecycle=excluded.lifecycle, items=excluded.items, total=excluded.total, currency=excluded.currency,
    customer_name=coalesce(excluded.customer_name,checkout_sessions.customer_name),
    customer_email=coalesce(excluded.customer_email,checkout_sessions.customer_email),
    customer_phone=coalesce(excluded.customer_phone,checkout_sessions.customer_phone), country=coalesce(excluded.country,checkout_sessions.country),
    consent_marketing=excluded.consent_marketing,
    status=CASE WHEN jsonb_array_length(excluded.items)=0 THEN 'expired' WHEN checkout_sessions.status='abandoned' THEN 'active' ELSE checkout_sessions.status END,
    abandoned_at=NULL, last_activity_at=now(), updated_at=now();
END $$;
REVOKE ALL ON FUNCTION public.upsert_checkout_session(uuid,text,jsonb,numeric,text,text,text,text,text,boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.upsert_checkout_session(uuid,text,jsonb,numeric,text,text,text,text,text,boolean) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.mark_stale_checkouts(p_threshold_minutes integer DEFAULT 60)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE changed integer;
BEGIN
  IF NOT public.is_admin() THEN RAISE EXCEPTION 'Admin access required'; END IF;
  IF p_threshold_minutes NOT IN (30,60,180,360,720,1440) THEN RAISE EXCEPTION 'Invalid threshold'; END IF;
  UPDATE checkout_sessions SET status='abandoned', abandoned_at=now(), updated_at=now()
  WHERE status='active' AND last_activity_at < now() - make_interval(mins => p_threshold_minutes);
  GET DIAGNOSTICS changed = ROW_COUNT;
  RETURN changed;
END $$;
REVOKE ALL ON FUNCTION public.mark_stale_checkouts(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mark_stale_checkouts(integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.checkout_recovery_summary(p_since timestamptz DEFAULT NULL)
RETURNS TABLE(abandoned_count bigint, unrecovered_value numeric, recovered_count bigint, recovered_revenue numeric, recovery_rate numeric)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_admin() THEN RAISE EXCEPTION 'Admin access required'; END IF;
  RETURN QUERY SELECT
    count(*) FILTER (WHERE status='abandoned'),
    coalesce(sum(total) FILTER (WHERE status='abandoned'),0),
    count(*) FILTER (WHERE status='recovered'),
    coalesce(sum(total) FILTER (WHERE status='recovered'),0),
    CASE WHEN count(*) FILTER (WHERE status IN ('abandoned','recovered'))=0 THEN 0::numeric
      ELSE round(100.0 * count(*) FILTER (WHERE status='recovered') / count(*) FILTER (WHERE status IN ('abandoned','recovered')),1) END
  FROM checkout_sessions WHERE lifecycle='checkout' AND (p_since IS NULL OR created_at >= p_since);
END $$;
REVOKE ALL ON FUNCTION public.checkout_recovery_summary(timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.checkout_recovery_summary(timestamptz) TO authenticated;

