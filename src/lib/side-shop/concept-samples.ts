import { SIDE_SHOP_TEMPLATES } from "@/lib/side-shop/constants";
import type { ShopSiteContent } from "@/lib/side-shop/site-content";

/** 컨셉 템플릿 미리보기용 샘플 콘텐츠 (실제 신청 데이터 아님) */
export function buildConceptSample(templateId: string): ShopSiteContent | null {
  const meta = SIDE_SHOP_TEMPLATES.find((t) => t.id === templateId);
  if (!meta) return null;

  const baseBusiness = {
    business_name: "사이드데모 주식회사",
    ceo_name: "김사이드",
    business_registration_number: "123-45-67890",
    mail_order_number: "2024-서울강남-0123",
    business_address: "서울특별시 강남구 테헤란로 123",
    contact_phone: "02-1234-5678",
    contact_email: "hello@sidedemo.example",
  };

  const common = {
    version: 1 as const,
    template_id: meta.id,
    tone: meta.tone,
    logo_url: null as string | null,
    hero_image_urls: [] as string[],
    cafe24_store_url: "https://demo.cafe24.com",
    cta_shop_url: "https://demo.cafe24.com",
    business: baseBusiness,
    generated_at: new Date().toISOString(),
  };

  if (meta.tone === "minimal") {
    return {
      ...common,
      brand_name: "Northline",
      tagline: "단순한 구조로, 선명한 메시지를.",
      about_body:
        "Northline은 불필요한 장식을 줄이고, 제품과 브랜드가 먼저 보이도록 설계된 회사 소개 템플릿입니다.\n\n여백과 타이포만으로도 전문적인 인상을 남깁니다.",
      primary_color: "#356AE6",
      highlights: ["명확한 한 줄 소개", "빠른 문의 CTA", "사업자 정보 정리"],
      cta_inquiry: "문의하기",
    };
  }

  if (meta.tone === "brand") {
    return {
      ...common,
      brand_name: "Lumen Atelier",
      tagline: "브랜드의 결을 이야기하는 홈페이지.",
      about_body:
        "Lumen Atelier는 비주얼과 스토리 중심으로 브랜드를 소개합니다.\n\n히어로·강점·소개 흐름으로 방문자가 10초 안에 브랜드를 이해하도록 돕습니다.",
      primary_color: "#5B8DEF",
      highlights: ["스토리형 소개", "비주얼 히어로", "감성 CTA"],
      cta_inquiry: "브랜드 문의",
    };
  }

  return {
    ...common,
    brand_name: "Apex Partners",
    tagline: "신뢰가 먼저인 B2B 소개 페이지.",
    about_body:
      "Apex Partners는 기업·서비스 소개에 맞춘 템플릿입니다.\n\n연락처·사업자 정보·핵심 강점을 한눈에 배치해 문의 전환을 돕습니다.",
    primary_color: "#2B5AD4",
    highlights: ["비즈니스 문의", "사업자 정보 강조", "신뢰 톤 레이아웃"],
    cta_inquiry: "비즈니스 문의",
  };
}

export function isValidConceptTemplateId(id: string): boolean {
  return SIDE_SHOP_TEMPLATES.some((t) => t.id === id);
}
