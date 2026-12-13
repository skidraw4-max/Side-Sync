import { NextResponse } from "next/server";
import { rateLimit, tooManyRequests } from "@/lib/api-guard";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sealShopSecret } from "@/lib/side-shop/credentials";
import { deliverShopMail } from "@/lib/side-shop/mail";
import {
  getColorPreset,
  isColorPresetId,
  isFontPresetId,
  isUiPresetId,
  legacyTemplateIdFromUi,
  type ShopUiPresetId,
} from "@/lib/side-shop/presets";

interface SubmitBody {
  id?: string;
  template_id?: string;
  color_preset_id?: string;
  font_preset_id?: string;
  ui_preset_id?: string;
  cafe24_store_url?: string;
  cafe24_design_login_id?: string;
  cafe24_design_login_password?: string;
  business_name?: string;
  ceo_name?: string;
  business_registration_number?: string;
  mail_order_number?: string | null;
  business_address?: string;
  contact_phone?: string;
  contact_email?: string;
  contact_channel?: string | null;
  industry?: string | null;
  brand_name?: string;
  tagline?: string;
  about_body?: string;
  primary_color?: string | null;
  tone?: string | null;
  logo_path?: string | null;
  hero_image_paths?: string[];
  highlights?: string[];
  cta_shop_url?: string | null;
  cta_inquiry?: string | null;
}

const EDITABLE = new Set(["draft", "needs_revision", "submitted"]);

/** POST — 신청 접수/재접수 (디자인 계정 비번 서버 밀봉) */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  // 사용자당 10분 윈도우 요청 제한 (남용·중복 클릭 방지)
  const limited = await rateLimit(`shop-submit:${user.id}`, 10, 10 * 60 * 1000);
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  let body: SubmitBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const loginId = (body.cafe24_design_login_id ?? "").trim();
  const loginPw = (body.cafe24_design_login_password ?? "").trim();
  const editId = body.id?.trim();

  if (!loginId) {
    return NextResponse.json(
      { error: "Cafe24 디자인 편집 계정 ID가 필요합니다." },
      { status: 400 }
    );
  }
  if (!editId && !loginPw) {
    return NextResponse.json(
      { error: "Cafe24 디자인 편집 계정 비밀번호가 필요합니다." },
      { status: 400 }
    );
  }

  const colorId = body.color_preset_id ?? "";
  const fontId = body.font_preset_id ?? "";
  const uiId = body.ui_preset_id ?? "";
  if (!isColorPresetId(colorId) || !isFontPresetId(fontId) || !isUiPresetId(uiId)) {
    return NextResponse.json(
      { error: "색상·폰트·UI 프리셋을 모두 선택해 주세요." },
      { status: 400 }
    );
  }

  const color = getColorPreset(colorId);
  const templateId = legacyTemplateIdFromUi(uiId as ShopUiPresetId);

  const now = new Date().toISOString();
  const fields: Record<string, unknown> = {
    status: "submitted",
    template_id: templateId,
    color_preset_id: colorId,
    font_preset_id: fontId,
    ui_preset_id: uiId,
    cafe24_store_url: (body.cafe24_store_url ?? "").trim() || null,
    cafe24_design_login_id: loginId,
    business_name: (body.business_name ?? "").trim() || null,
    ceo_name: (body.ceo_name ?? "").trim() || null,
    business_registration_number: (body.business_registration_number ?? "").trim() || null,
    mail_order_number: body.mail_order_number?.trim() || null,
    business_address: (body.business_address ?? "").trim() || null,
    contact_phone: (body.contact_phone ?? "").trim() || null,
    contact_email: (body.contact_email ?? "").trim() || null,
    contact_channel: body.contact_channel?.trim() || null,
    industry: body.industry?.trim() || null,
    brand_name: (body.brand_name ?? "").trim() || null,
    tagline: (body.tagline ?? "").trim() || null,
    about_body: (body.about_body ?? "").trim() || null,
    primary_color: body.primary_color?.trim() || color.primary,
    tone: uiId,
    logo_path: body.logo_path ?? null,
    hero_image_paths: body.hero_image_paths ?? [],
    highlights: body.highlights ?? [],
    cta_shop_url: body.cta_shop_url?.trim() || null,
    cta_inquiry: body.cta_inquiry?.trim() || null,
    submitted_at: now,
    updated_at: now,
    revision_note: null,
  };

  if (loginPw) {
    fields.cafe24_design_login_password = sealShopSecret(loginPw);
  }

  if (editId) {
    const { data: existing, error: findErr } = await (supabase as any)
      .from("shop_applications")
      .select("id, status, user_id")
      .eq("id", editId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (findErr || !existing) {
      return NextResponse.json({ error: "수정할 신청을 찾을 수 없습니다." }, { status: 404 });
    }
    if (!EDITABLE.has(String(existing.status))) {
      return NextResponse.json({ error: "현재 상태에서는 수정할 수 없습니다." }, { status: 400 });
    }

    const { data, error } = await (supabase as any)
      .from("shop_applications")
      .update(fields)
      .eq("id", editId)
      .eq("user_id", user.id)
      .select("id")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    await notifySubmitted(String(data.id), fields);
    return NextResponse.json({ data: { id: data.id } });
  }

  const { data, error } = await (supabase as any)
    .from("shop_applications")
    .insert({ ...fields, user_id: user.id })
    .select("id")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await notifySubmitted(String(data.id), fields);
  return NextResponse.json({ data: { id: data.id } });
}

async function notifySubmitted(id: string, fields: Record<string, unknown>) {
  const admin = createAdminClient();
  if (!admin) return;
  await deliverShopMail(admin, id, {
    event: "submitted",
    brandName: String(fields.brand_name ?? ""),
    contactEmail: fields.contact_email ? String(fields.contact_email) : null,
    applicationId: id,
  });
}
