-- Side Shop foundation (stage 0 schema)
-- Applications, templates catalog seed, generated sites. RLS on; generation APIs later.

create table if not exists public.shop_templates (
  id text primary key,
  name text not null,
  summary text not null default '',
  tone text not null check (tone in ('minimal', 'brand', 'b2b')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.shop_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'draft'
    check (status in (
      'draft', 'submitted', 'in_review', 'needs_revision', 'rejected',
      'approved', 'generating', 'preview_ready', 'published', 'generation_failed'
    )),
  template_id text references public.shop_templates (id),
  cafe24_store_url text,
  business_name text,
  ceo_name text,
  business_registration_number text,
  mail_order_number text,
  business_address text,
  contact_phone text,
  contact_email text,
  contact_channel text,
  industry text,
  brand_name text,
  tagline text,
  about_body text,
  primary_color text,
  tone text,
  logo_path text,
  hero_image_paths text[] not null default '{}',
  products jsonb not null default '[]'::jsonb,
  highlights jsonb not null default '[]'::jsonb,
  faq jsonb not null default '[]'::jsonb,
  social_links jsonb not null default '{}'::jsonb,
  cta_shop_url text,
  cta_inquiry text,
  package_code text,
  desired_launch_at date,
  revision_note text,
  admin_note text,
  payload_snapshot jsonb,
  submitted_at timestamptz,
  approved_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists shop_applications_user_id_idx
  on public.shop_applications (user_id);
create index if not exists shop_applications_status_idx
  on public.shop_applications (status);

create table if not exists public.shop_sites (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null unique references public.shop_applications (id) on delete cascade,
  slug text not null unique,
  template_id text not null references public.shop_templates (id),
  status text not null default 'preview'
    check (status in ('preview', 'published', 'archived')),
  preview_token text,
  content jsonb not null default '{}'::jsonb,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists shop_sites_slug_idx on public.shop_sites (slug);

insert into public.shop_templates (id, name, summary, tone)
values
  ('minimal-store', '미니멀 스토어', '상품 중심, 여백·타이포 위주 홈·소개', 'minimal'),
  ('brand-story', '브랜드 스토리', '감성 소개·비주얼 중심 홈·소개', 'brand'),
  ('b2b-intro', 'B2B 소개', '전문·신뢰 톤의 기업/서비스 소개', 'b2b')
on conflict (id) do update set
  name = excluded.name,
  summary = excluded.summary,
  tone = excluded.tone,
  is_active = true;

alter table public.shop_templates enable row level security;
alter table public.shop_applications enable row level security;
alter table public.shop_sites enable row level security;

-- Templates: anyone can read active catalog
drop policy if exists shop_templates_select_active on public.shop_templates;
create policy shop_templates_select_active
  on public.shop_templates for select
  to anon, authenticated
  using (is_active = true);

-- Applications: owner only (admin via service role / later app_metadata policies)
drop policy if exists shop_applications_select_own on public.shop_applications;
create policy shop_applications_select_own
  on public.shop_applications for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists shop_applications_insert_own on public.shop_applications;
create policy shop_applications_insert_own
  on public.shop_applications for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists shop_applications_update_own_draft on public.shop_applications;
create policy shop_applications_update_own_draft
  on public.shop_applications for update
  to authenticated
  using (
    (select auth.uid()) = user_id
    and status in ('draft', 'needs_revision', 'submitted')
  )
  with check ((select auth.uid()) = user_id);

-- Sites: published readable; owners can read linked preview
drop policy if exists shop_sites_select_published on public.shop_sites;
create policy shop_sites_select_published
  on public.shop_sites for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists shop_sites_select_own on public.shop_sites;
create policy shop_sites_select_own
  on public.shop_sites for select
  to authenticated
  using (
    exists (
      select 1 from public.shop_applications a
      where a.id = shop_sites.application_id and a.user_id = (select auth.uid())
    )
  );

grant select on public.shop_templates to anon, authenticated;
grant select, insert, update on public.shop_applications to authenticated;
grant select on public.shop_sites to anon, authenticated;

comment on table public.shop_applications is 'Side Shop 제작 신청 (stage 0+)';
comment on table public.shop_sites is 'Side Shop 생성 사이트 미리보기/게시';
