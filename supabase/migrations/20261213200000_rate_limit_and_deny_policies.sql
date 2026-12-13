-- 1) 전역 API 요청 제한 (서버리스 인스턴스 간 공유) -------------------------
CREATE TABLE IF NOT EXISTS public.api_rate_limits (
  key text PRIMARY KEY,
  count integer NOT NULL,
  reset_at timestamptz NOT NULL
);

ALTER TABLE public.api_rate_limits ENABLE ROW LEVEL SECURITY;
-- 서버(service role)만 접근. 일반 역할은 명시적으로 전부 차단
DROP POLICY IF EXISTS api_rate_limits_deny_all ON public.api_rate_limits;
CREATE POLICY api_rate_limits_deny_all ON public.api_rate_limits
  AS RESTRICTIVE FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);

CREATE OR REPLACE FUNCTION public.check_rate_limit(
  p_key text,
  p_limit integer,
  p_window_seconds integer
)
RETURNS TABLE (allowed boolean, retry_after integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_now timestamptz := now();
  v_count integer;
  v_reset timestamptz;
BEGIN
  INSERT INTO public.api_rate_limits AS r (key, count, reset_at)
  VALUES (p_key, 1, v_now + make_interval(secs => p_window_seconds))
  ON CONFLICT (key) DO UPDATE SET
    count = CASE WHEN r.reset_at <= v_now THEN 1 ELSE r.count + 1 END,
    reset_at = CASE WHEN r.reset_at <= v_now
                    THEN v_now + make_interval(secs => p_window_seconds)
                    ELSE r.reset_at END
  RETURNING r.count, r.reset_at INTO v_count, v_reset;

  -- 가끔 만료 행 정리 (테이블 비대화 방지)
  IF random() < 0.01 THEN
    DELETE FROM public.api_rate_limits WHERE reset_at < v_now - interval '1 hour';
  END IF;

  RETURN QUERY
  SELECT v_count <= p_limit,
         GREATEST(1, CEIL(EXTRACT(EPOCH FROM (v_reset - v_now)))::integer);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.check_rate_limit(text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_rate_limit(text, integer, integer) TO service_role;

-- 2) 서버 전용 테이블: 정책 없음(암묵적 차단) → 명시적 차단 정책으로 의도 표시 -----
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['chat_rooms', 'shop_cafe24_connections', 'shop_credential_access_log']
  LOOP
    IF to_regclass('public.' || t) IS NOT NULL THEN
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_deny_all', t);
      EXECUTE format(
        'CREATE POLICY %I ON public.%I AS RESTRICTIVE FOR ALL TO anon, authenticated USING (false) WITH CHECK (false)',
        t || '_deny_all', t
      );
    END IF;
  END LOOP;
END $$;
