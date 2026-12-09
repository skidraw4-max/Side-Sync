-- Side Shop: Cafe24 OAuth 연결 + shop-assets 스토리지 정책
-- 토큰 테이블은 service role만 읽고 씀 (authenticated GRANT 없음)

create table if not exists public.shop_cafe24_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  mall_id text not null,
  access_token text not null,
  refresh_token text,
  expires_at timestamptz,
  scopes text,
  store_snapshot jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, mall_id)
);

create index if not exists shop_cafe24_connections_user_id_idx
  on public.shop_cafe24_connections (user_id);

alter table public.shop_cafe24_connections enable row level security;

-- 정책·GRANT 없음 → PostgREST로는 접근 불가, service role만 사용
revoke all on public.shop_cafe24_connections from anon, authenticated;

comment on table public.shop_cafe24_connections is 'Side Shop Cafe24 OAuth (service role only)';

-- Storage: shop-assets 버킷 (없으면 생성은 API ensure-shop-bucket에서)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'shop-assets',
  'shop-assets',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists shop_assets_select_public on storage.objects;
create policy shop_assets_select_public
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'shop-assets');

drop policy if exists shop_assets_insert_own on storage.objects;
create policy shop_assets_insert_own
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'shop-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists shop_assets_update_own on storage.objects;
create policy shop_assets_update_own
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'shop-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'shop-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists shop_assets_delete_own on storage.objects;
create policy shop_assets_delete_own
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'shop-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
