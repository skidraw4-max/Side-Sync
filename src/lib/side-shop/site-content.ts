import type { Database } from "@/types/database";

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
  version: 1;
  template_id: string;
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

/** 신청 행 → 미리보기/게시용 content JSON */
export function buildSiteContent(app: ShopApplicationRow): ShopSiteContent {
  return {
    version: 1,
    template_id: app.template_id ?? "minimal-store",
    brand_name: (app.brand_name ?? "").trim() || "브랜드",
    tagline: (app.tagline ?? "").trim(),
    about_body: (app.about_body ?? "").trim(),
    primary_color: (app.primary_color ?? "#356AE6").trim() || "#356AE6",
    tone: app.tone,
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

/** ASCII 슬러그 + 신청 id 접미사로 충돌 방지 */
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
  if (o.version !== 1 || typeof o.brand_name !== "string") return null;
  return {
    ...o,
    logo_url: o.logo_url ?? null,
    hero_image_urls: Array.isArray(o.hero_image_urls) ? o.hero_image_urls : [],
    highlights: Array.isArray(o.highlights) ? o.highlights : [],
  } as ShopSiteContent;
}
