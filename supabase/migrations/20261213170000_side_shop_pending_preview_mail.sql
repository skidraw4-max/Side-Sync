-- 게시 중 수정본은 pending에만 두고, 마지막 발송 내용으로 재발송한다.

alter table public.shop_sites
  add column if not exists pending_content jsonb,
  add column if not exists pending_preview_token text;

comment on column public.shop_sites.pending_content is '게시 후 수정 미리보기. 재게시 때 content로 옮긴다';
comment on column public.shop_sites.pending_preview_token is 'pending_content 열람 토큰';

alter table public.shop_applications
  add column if not exists last_mail_event text,
  add column if not exists last_mail_payload jsonb;

comment on column public.shop_applications.last_mail_event is '마지막 상태 메일 종류';
comment on column public.shop_applications.last_mail_payload is '재발송에 쓰는 제목·본문 재료';
