-- 색상·폰트·UI 축 프리셋 컬럼

alter table public.shop_applications
  add column if not exists color_preset_id text,
  add column if not exists font_preset_id text,
  add column if not exists ui_preset_id text;

comment on column public.shop_applications.color_preset_id is '색상 프리셋 id (navy-blue|slate-cool|forest)';
comment on column public.shop_applications.font_preset_id is '폰트 프리셋 id (pretendard|display|business)';
comment on column public.shop_applications.ui_preset_id is 'UI 프리셋 id (minimal|brand|b2b)';

-- 기존 template_id 기반 백필
update public.shop_applications
set
  ui_preset_id = case template_id
    when 'brand-story' then 'brand'
    when 'b2b-intro' then 'b2b'
    else 'minimal'
  end,
  color_preset_id = coalesce(color_preset_id, 'navy-blue'),
  font_preset_id = coalesce(font_preset_id, 'pretendard')
where ui_preset_id is null;
