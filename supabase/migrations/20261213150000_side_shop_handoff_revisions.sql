-- 몰 반영 인수인계, 게시 후 수정 1회, 디자인 비밀번호 열람 로그.
-- 신청 status 체크 제약은 바꾸지 않는다.

alter table public.shop_applications
  add column if not exists handoff_status text not null default 'pending',
  add column if not exists handoff_checklist jsonb not null default '{"login":false,"main":false,"brand":false}'::jsonb,
  add column if not exists cafe24_applied_at timestamptz,
  add column if not exists customer_confirmed_at timestamptz,
  add column if not exists post_publish_revision_limit integer not null default 1,
  add column if not exists post_publish_revisions_used integer not null default 0,
  add column if not exists revision_cycle_after_publish boolean not null default false,
  add column if not exists last_mail_error text;

alter table public.shop_applications
  drop constraint if exists shop_applications_handoff_status_check;

alter table public.shop_applications
  add constraint shop_applications_handoff_status_check
  check (handoff_status in ('pending', 'applied', 'confirmed'));

alter table public.shop_applications
  drop constraint if exists shop_applications_revision_limit_check;

alter table public.shop_applications
  add constraint shop_applications_revision_limit_check
  check (post_publish_revision_limit >= 0 and post_publish_revisions_used >= 0);

comment on column public.shop_applications.handoff_status is '카페24 반영: pending | applied | confirmed';
comment on column public.shop_applications.handoff_checklist is '운영 체크: login, main, brand';
comment on column public.shop_applications.post_publish_revision_limit is '게시 후 무료 수정 가능 횟수';
comment on column public.shop_applications.post_publish_revisions_used is '게시 후 재게시로 소진한 수정 횟수';
comment on column public.shop_applications.revision_cycle_after_publish is '게시 이후 수정 사이클이면 재게시 때 used를 1 올린다';

create table if not exists public.shop_credential_access_log (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.shop_applications (id) on delete cascade,
  admin_user_id uuid not null,
  action text not null check (action in ('reveal', 'discard')),
  created_at timestamptz not null default now()
);

create index if not exists shop_credential_access_log_application_id_idx
  on public.shop_credential_access_log (application_id, created_at desc);

comment on table public.shop_credential_access_log is '디자인 비밀번호 열람·폐기 기록. service role만 접근';

alter table public.shop_credential_access_log enable row level security;

revoke all on table public.shop_credential_access_log from anon, authenticated;
