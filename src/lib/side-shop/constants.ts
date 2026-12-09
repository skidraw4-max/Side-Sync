/** Side Shop — 0단계 기반 상수 (도메인·상태·템플릿 카탈로그) */

export const SIDE_SHOP_DOMAIN = "shop.sidesync.io";
export const SIDE_SHOP_ORIGIN = `https://${SIDE_SHOP_DOMAIN}`;
/** 메인 앱(로그인·세션) 오리진 — shop 서브도메인과 쿠키 공유 전제 */
export const SIDE_SYNC_ORIGIN = "https://sidesync.io";
/** 메인 앱 내 path (서브도메인 rewrite 대상) */
export const SIDE_SHOP_BASE_PATH = "/shop";

export const SIDE_SHOP_APPLICATION_STATUSES = [
  "draft",
  "submitted",
  "in_review",
  "needs_revision",
  "rejected",
  "approved",
  "generating",
  "preview_ready",
  "published",
  "generation_failed",
] as const;

export type SideShopApplicationStatus = (typeof SIDE_SHOP_APPLICATION_STATUSES)[number];

export interface SideShopTemplateMeta {
  id: string;
  name: string;
  summary: string;
  tone: "minimal" | "brand" | "b2b";
}

/** 회사 홈페이지 템플릿 카탈로그 (id는 DB FK 호환 유지) */
export const SIDE_SHOP_TEMPLATES: readonly SideShopTemplateMeta[] = [
  {
    id: "minimal-store",
    name: "미니멀 회사 홈",
    summary: "여백·타이포 중심의 심플한 회사 소개 홈",
    tone: "minimal",
  },
  {
    id: "brand-story",
    name: "브랜드 회사 홈",
    summary: "비주얼·스토리 중심의 감성 회사 소개",
    tone: "brand",
  },
  {
    id: "b2b-intro",
    name: "B2B 회사 홈",
    summary: "신뢰·전문 톤의 기업/서비스 소개",
    tone: "b2b",
  },
] as const;

export function isShopHost(hostname: string): boolean {
  const host = hostname.toLowerCase().split(":")[0];
  return (
    host === SIDE_SHOP_DOMAIN ||
    host === "shop.localhost" ||
    host.startsWith("shop.localhost.")
  );
}
