import type { Database } from "@/types/database";
import {
  getColorPreset,
  getFontPreset,
  getUiPreset,
  legacyTemplateIdFromUi,
  uiFromLegacyTemplateId,
  type ShopColorPresetId,
  type ShopFontPresetId,
  type ShopUiPresetId,
} from "@/lib/side-shop/presets";

export type ShopApplicationRow = Database["public"]["Tables"]["shop_applications"]["Row"];

export interface ShopSiteBusinessBlock {
  business_name: string;
  ceo_name: string;
  business_registration_number: string;
  mail_order_number: string | null;
  business_address: string;
  contact_phone: string;
  contact_email: string;
}

export interface ShopSiteContent {
  version: 1 | 2;
  template_id: string;
  color_preset_id: ShopColorPresetId;
  font_preset_id: ShopFontPresetId;
  ui_preset_id: ShopUiPresetId;
  brand_name: string;
  tagline: string;
  about_body: string;
  primary_color: string;
  tone: string | null;
  highlights: string[];
  logo_url: string | null;
  hero_image_urls: string[];
  cafe24_store_url: string | null;
  cta_shop_url: string | null;
  cta_inquiry: string | null;
  business: ShopSiteBusinessBlock;
  generated_at: string;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is string => typeof v === "string" && v.trim().length > 0);
}

function resolveAxes(app: ShopApplicationRow): {
  color_preset_id: ShopColorPresetId;
  font_preset_id: ShopFontPresetId;
  ui_preset_id: ShopUiPresetId;
  template_id: string;
} {
  const ui_preset_id = (app.ui_preset_id as ShopUiPresetId | null)
    ?? uiFromLegacyTemplateId(app.template_id);
  const color_preset_id = (app.color_preset_id as ShopColorPresetId | null) ?? "navy-blue";
  const font_preset_id = (app.font_preset_id as ShopFontPresetId | null) ?? "pretendard";
  const template_id = app.template_id ?? legacyTemplateIdFromUi(ui_preset_id);
  return { color_preset_id, font_preset_id, ui_preset_id, template_id };
}

/** 신청 행 → 미리보기/게시용 content JSON */
export function buildSiteContent(app: ShopApplicationRow): ShopSiteContent {
  const axes = resolveAxes(app);
  const color = getColorPreset(axes.color_preset_id);

  return {
    version: 2,
    template_id: axes.template_id,
    color_preset_id: axes.color_preset_id,
    font_preset_id: axes.font_preset_id,
    ui_preset_id: axes.ui_preset_id,
    brand_name: (app.brand_name ?? "").trim() || "브랜드",
    tagline: (app.tagline ?? "").trim(),
    about_body: (app.about_body ?? "").trim(),
    primary_color: (app.primary_color ?? color.primary).trim() || color.primary,
    tone: app.tone ?? axes.ui_preset_id,
    highlights: asStringArray(app.highlights),
    logo_url: app.logo_path,
    hero_image_urls: asStringArray(app.hero_image_paths),
    cafe24_store_url: app.cafe24_store_url,
    cta_shop_url: app.cta_shop_url ?? app.cafe24_store_url,
    cta_inquiry: app.cta_inquiry,
    business: {
      business_name: (app.business_name ?? "").trim(),
      ceo_name: (app.ceo_name ?? "").trim(),
      business_registration_number: (app.business_registration_number ?? "").trim(),
      mail_order_number: app.mail_order_number,
      business_address: (app.business_address ?? "").trim(),
      contact_phone: (app.contact_phone ?? "").trim(),
      contact_email: (app.contact_email ?? "").trim(),
    },
    generated_at: new Date().toISOString(),
  };
}

export function buildSiteSlug(brandName: string, applicationId: string): string {
  const ascii = brandName
    .toLowerCase()
    .trim()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36);
  const suffix = applicationId.replace(/-/g, "").slice(0, 8);
  return `${ascii || "shop"}-${suffix}`;
}

export function parseSiteContent(raw: unknown): ShopSiteContent | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Partial<ShopSiteContent>;
  if (typeof o.brand_name !== "string") return null;

  const ui_preset_id =
    o.ui_preset_id ?? uiFromLegacyTemplateId(o.template_id ?? null);
  const color_preset_id = o.color_preset_id ?? "navy-blue";
  const font_preset_id = o.font_preset_id ?? "pretendard";
  const color = getColorPreset(color_preset_id);

  return {
    version: o.version === 2 ? 2 : 1,
    template_id: o.template_id ?? legacyTemplateIdFromUi(ui_preset_id),
    color_preset_id: getColorPreset(color_preset_id).id,
    font_preset_id: getFontPreset(font_preset_id).id,
    ui_preset_id: getUiPreset(ui_preset_id).id,
    brand_name: o.brand_name,
    tagline: o.tagline ?? "",
    about_body: o.about_body ?? "",
    primary_color: o.primary_color ?? color.primary,
    tone: o.tone ?? ui_preset_id,
    highlights: Array.isArray(o.highlights) ? o.highlights : [],
    logo_url: o.logo_url ?? null,
    hero_image_urls: Array.isArray(o.hero_image_urls) ? o.hero_image_urls : [],
    cafe24_store_url: o.cafe24_store_url ?? null,
    cta_shop_url: o.cta_shop_url ?? null,
    cta_inquiry: o.cta_inquiry ?? null,
    business: o.business ?? {
      business_name: "",
      ceo_name: "",
      business_registration_number: "",
      mail_order_number: null,
      business_address: "",
      contact_phone: "",
      contact_email: "",
    },
    generated_at: o.generated_at ?? new Date().toISOString(),
  };
}

/** 축 조합으로 샘플/미리보기 content 생성 */
export function buildComboPreviewContent(input: {
  color_preset_id: ShopColorPresetId;
  font_preset_id: ShopFontPresetId;
  ui_preset_id: ShopUiPresetId;
  brand_name?: string;
  tagline?: string;
  about_body?: string;
  highlights?: string[];
}): ShopSiteContent {
  const color = getColorPreset(input.color_preset_id);
  const ui = getUiPreset(input.ui_preset_id);
  return {
    version: 2,
    template_id: ui.legacyTemplateId,
    color_preset_id: color.id,
    font_preset_id: getFontPreset(input.font_preset_id).id,
    ui_preset_id: ui.id,
    brand_name: input.brand_name ?? "Northline Studio",
    tagline: input.tagline ?? "색 · 폰트 · UI를 조합한 회사 홈 미리보기",
    about_body:
      input.about_body ??
      "선택한 색상·폰트·레이아웃이 어떻게 보이는지 확인하는 샘플입니다.\n신청 시 입력한 회사 정보로 실제 페이지가 생성됩니다.",
    primary_color: color.primary,
    tone: ui.id,
    highlights: input.highlights ?? ["색상 프리셋", "폰트 프리셋", "UI 레이아웃"],
    logo_url: null,
    hero_image_urls: [],
    cafe24_store_url: "https://demo.cafe24.com",
    cta_shop_url: "https://demo.cafe24.com",
    cta_inquiry: "문의하기",
    business: {
      business_name: "사이드데모 주식회사",
      ceo_name: "김사이드",
      business_registration_number: "123-45-67890",
      mail_order_number: "2024-서울강남-0123",
      business_address: "서울특별시 강남구 테헤란로 123",
      contact_phone: "02-1234-5678",
      contact_email: "hello@sidedemo.example",
    },
    generated_at: new Date().toISOString(),
  };
}
