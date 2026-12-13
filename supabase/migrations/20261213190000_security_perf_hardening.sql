-- 전체 점검(2026-12-13) 후속: Supabase advisor 지적 사항 정리
-- 1) RLS initplan: auth.uid()/role()/jwt() 를 (select ...) 로 감싸 행마다 재평가되지 않게 함
-- 2) projects 중복 SELECT 정책 정리 (동일 조건 true 4개 → 1개)
-- 3) SECURITY DEFINER 트리거 함수의 RPC 노출 차단, search_path 고정
-- 4) FK 커버링 인덱스 추가
-- 5) avatars 버킷 용량·형식 제한

-- 1) RLS initplan --------------------------------------------------------
DO $$
DECLARE
  r record;
  new_qual text;
  new_check text;
  stmt text;
  pat constant text := '(?<!select )auth\.(uid|role|jwt)\(\)';
BEGIN
  FOR r IN
    SELECT schemaname, tablename, policyname, qual, with_check
    FROM pg_policies
    WHERE schemaname = 'public'
      AND (coalesce(qual, '') || ' ' || coalesce(with_check, '')) ~* pat
  LOOP
    new_qual := CASE WHEN r.qual IS NULL THEN NULL
      ELSE regexp_replace(r.qual, pat, '(select auth.\1())', 'gi') END;
    new_check := CASE WHEN r.with_check IS NULL THEN NULL
      ELSE regexp_replace(r.with_check, pat, '(select auth.\1())', 'gi') END;

    stmt := format('ALTER POLICY %I ON %I.%I', r.policyname, r.schemaname, r.tablename);
    IF new_qual IS NOT NULL THEN
      stmt := stmt || format(' USING (%s)', new_qual);
    END IF;
    IF new_check IS NOT NULL THEN
      stmt := stmt || format(' WITH CHECK (%s)', new_check);
    END IF;
    EXECUTE stmt;
  END LOOP;
END $$;

-- 2) projects 중복 SELECT 정책 (모두 USING true) ---------------------------
DROP POLICY IF EXISTS "Allow public read access on projects" ON public.projects;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.projects;
DROP POLICY IF EXISTS "Allow select for all authenticated users" ON public.projects;
-- 남는 정책: "Anyone can view projects" (public, SELECT, true)

-- 3) SECURITY DEFINER 함수 ------------------------------------------------
-- 트리거 전용 함수는 /rest/v1/rpc 로 호출될 필요가 없음 (트리거 실행에는 EXECUTE 권한 불필요)
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_leader_on_application_pending() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.sync_profile_email_from_auth() FROM PUBLIC, anon, authenticated;
-- 워크스페이스 채팅 채널 보장 RPC: 로그인 사용자만 (함수 내부에서도 팀원 검증)
REVOKE EXECUTE ON FUNCTION public.ensure_project_channels(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ensure_project_channels(uuid) TO authenticated;

ALTER FUNCTION public.handle_new_user() SET search_path = public, pg_temp;
ALTER FUNCTION public.tasks_set_updated_at() SET search_path = public, pg_temp;

-- 4) FK 커버링 인덱스 -----------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_announcements_author_id ON public.announcements (author_id);
CREATE INDEX IF NOT EXISTS idx_certificates_project_id ON public.certificates (project_id);
CREATE INDEX IF NOT EXISTS idx_certificates_user_id ON public.certificates (user_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_author_id ON public.chat_messages (author_id);
CREATE INDEX IF NOT EXISTS idx_chat_rooms_project_id ON public.chat_rooms (project_id);
CREATE INDEX IF NOT EXISTS idx_notices_author_id ON public.notices (author_id);
CREATE INDEX IF NOT EXISTS idx_notices_project_id ON public.notices (project_id);
CREATE INDEX IF NOT EXISTS idx_notifications_source_project_id ON public.notifications (source_project_id);
CREATE INDEX IF NOT EXISTS idx_peer_evaluations_evaluatee_id ON public.peer_evaluations (evaluatee_id);
CREATE INDEX IF NOT EXISTS idx_peer_evaluations_evaluator_id ON public.peer_evaluations (evaluator_id);
CREATE INDEX IF NOT EXISTS idx_peer_evaluations_project_id ON public.peer_evaluations (project_id);
CREATE INDEX IF NOT EXISTS idx_peer_evaluations_target_id ON public.peer_evaluations (target_id);
CREATE INDEX IF NOT EXISTS idx_post_comments_author_id ON public.post_comments (author_id);
CREATE INDEX IF NOT EXISTS idx_post_comments_parent_id ON public.post_comments (parent_id);
CREATE INDEX IF NOT EXISTS idx_post_comments_post_id ON public.post_comments (post_id);
CREATE INDEX IF NOT EXISTS idx_project_certificate_codes_user_id ON public.project_certificate_codes (user_id);
CREATE INDEX IF NOT EXISTS idx_project_posts_author_id ON public.project_posts (author_id);
CREATE INDEX IF NOT EXISTS idx_project_posts_project_id ON public.project_posts (project_id);
CREATE INDEX IF NOT EXISTS idx_project_reviews_project_id ON public.project_reviews (project_id);
CREATE INDEX IF NOT EXISTS idx_project_reviews_reviewee_id ON public.project_reviews (reviewee_id);
CREATE INDEX IF NOT EXISTS idx_project_reviews_reviewer_id ON public.project_reviews (reviewer_id);
CREATE INDEX IF NOT EXISTS idx_projects_leader_id ON public.projects (leader_id);
CREATE INDEX IF NOT EXISTS idx_projects_team_leader_id ON public.projects (team_leader_id);
CREATE INDEX IF NOT EXISTS idx_shop_applications_template_id ON public.shop_applications (template_id);
CREATE INDEX IF NOT EXISTS idx_shop_sites_template_id ON public.shop_sites (template_id);
CREATE INDEX IF NOT EXISTS idx_task_comments_author_id ON public.task_comments (author_id);
CREATE INDEX IF NOT EXISTS idx_tasks_assignee_id ON public.tasks (assignee_id);
CREATE INDEX IF NOT EXISTS idx_tasks_requested_by ON public.tasks (requested_by);

-- 5) avatars 버킷: 5MB, 이미지 형식만 ---------------------------------------
UPDATE storage.buckets
SET file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/gif']
WHERE id = 'avatars';
