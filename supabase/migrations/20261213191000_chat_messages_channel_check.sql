-- chat_messages INSERT: 채널이 같은 프로젝트에 속하는지 검증 (기존 조건은 cc.project_id = cc.project_id 항상 참)
ALTER POLICY chat_messages_insert_workspace ON public.chat_messages
WITH CHECK (
  auth_is_project_workspace_member(project_id)
  AND author_id = (select auth.uid())
  AND (
    channel_id IS NULL
    OR EXISTS (
      SELECT 1 FROM public.chat_channels cc
      WHERE cc.id = chat_messages.channel_id AND cc.project_id = chat_messages.project_id
    )
  )
);
