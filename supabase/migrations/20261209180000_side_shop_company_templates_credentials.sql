-- 회사 홈 템플릿 카탈로그 갱신 + Cafe24 디자인 편집 계정 필드

alter table public.shop_applications
  add column if not exists cafe24_design_login_id text,
  add column if not exists cafe24_design_login_password text;

comment on column public.shop_applications.cafe24_design_login_id is
  'Cafe24 디자인 편집 가능 계정 ID (운영 수동 작업용)';
comment on column public.shop_applications.cafe24_design_login_password is
  'Cafe24 디자인 편집 계정 비밀번호 (운영자만 열람, 민감정보)';

-- 기존 3종을 회사 홈페이지 템플릿으로 재정의 (id 유지 → FK 안전)
insert into public.shop_templates (id, name, summary, tone)
values
  ('minimal-store', '미니멀 회사 홈', '여백·타이포 중심의 심플한 회사 소개 홈', 'minimal'),
  ('brand-story', '브랜드 회사 홈', '비주얼·스토리 중심의 감성 회사 소개', 'brand'),
  ('b2b-intro', 'B2B 회사 홈', '신뢰·전문 톤의 기업/서비스 소개', 'b2b')
on conflict (id) do update set
  name = excluded.name,
  summary = excluded.summary,
  tone = excluded.tone,
  is_active = true;
