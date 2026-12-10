/** Side Shop — 색상 · 폰트 · UI 축 프리셋 */

export type ShopColorPresetId = "navy-blue" | "slate-cool" | "forest";
export type ShopFontPresetId = "pretendard" | "display" | "business";
export type ShopUiPresetId = "minimal" | "brand" | "b2b";

export interface ShopColorPreset {
  id: ShopColorPresetId;
  name: string;
  summary: string;
  primary: string;
  bg: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
}

export interface ShopFontPreset {
  id: ShopFontPresetId;
  name: string;
  summary: string;
  /** CSS font-family */
  heading: string;
  body: string;
  headingWeight: number;
  tracking: string;
}

export interface ShopUiPreset {
  id: ShopUiPresetId;
  name: string;
  summary: string;
  /** shop_templates.id 호환 */
  legacyTemplateId: "minimal-store" | "brand-story" | "b2b-intro";
}

export const SHOP_COLOR_PRESETS: readonly ShopColorPreset[] = [
  {
    id: "navy-blue",
    name: "네이비 블루",
    summary: "브랜드 기본 · Primary #356AE6",
    primary: "#356AE6",
    bg: "#0F1A2A",
    surface: "#1A2B42",
    text: "#F3F5F8",
    muted: "#94A3B8",
    border: "#2E425C",
  },
  {
    id: "slate-cool",
    name: "슬레이트 쿨",
    summary: "차분한 블루그레이 액센트",
    primary: "#5B8DEF",
    bg: "#121820",
    surface: "#1C2530",
    text: "#F1F5F9",
    muted: "#94A3B8",
    border: "#334155",
  },
  {
    id: "forest",
    name: "포레스트",
    summary: "신뢰감 있는 그린 액센트",
    primary: "#16A085",
    bg: "#0F1A18",
    surface: "#1A2B28",
    text: "#F3F5F8",
    muted: "#86A8A0",
    border: "#2E4A44",
  },
] as const;

export const SHOP_FONT_PRESETS: readonly ShopFontPreset[] = [
  {
    id: "pretendard",
    name: "단정 산세리프",
    summary: "Pretendard 계열 · 깔끔한 기본",
    heading: "Pretendard, ui-sans-serif, system-ui, sans-serif",
    body: "Pretendard, ui-sans-serif, system-ui, sans-serif",
    headingWeight: 700,
    tracking: "-0.02em",
  },
  {
    id: "display",
    name: "디스플레이",
    summary: "세리프 헤드라인 · 감성 강조",
    heading: 'Georgia, "Noto Serif KR", "Times New Roman", serif',
    body: "Pretendard, ui-sans-serif, system-ui, sans-serif",
    headingWeight: 700,
    tracking: "-0.01em",
  },
  {
    id: "business",
    name: "비즈니스",
    summary: "타이트한 산세리프 · 정보 밀도",
    heading: 'Pretendard, "Noto Sans KR", ui-sans-serif, sans-serif',
    body: 'Pretendard, "Noto Sans KR", ui-sans-serif, sans-serif',
    headingWeight: 600,
    tracking: "0",
  },
] as const;

export const SHOP_UI_PRESETS: readonly ShopUiPreset[] = [
  {
    id: "minimal",
    name: "미니멀 UI",
    summary: "여백·타이포 중심 심플 레이아웃",
    legacyTemplateId: "minimal-store",
  },
  {
    id: "brand",
    name: "브랜드 UI",
    summary: "히어로·스토리 중심 감성 레이아웃",
    legacyTemplateId: "brand-story",
  },
  {
    id: "b2b",
    name: "B2B UI",
    summary: "연락·사업자 강조 신뢰형 레이아웃",
    legacyTemplateId: "b2b-intro",
  },
] as const;

export function getColorPreset(id: string | null | undefined): ShopColorPreset {
  return (
    SHOP_COLOR_PRESETS.find((p) => p.id === id) ?? SHOP_COLOR_PRESETS[0]!
  );
}

export function getFontPreset(id: string | null | undefined): ShopFontPreset {
  return SHOP_FONT_PRESETS.find((p) => p.id === id) ?? SHOP_FONT_PRESETS[0]!;
}

export function getUiPreset(id: string | null | undefined): ShopUiPreset {
  return SHOP_UI_PRESETS.find((p) => p.id === id) ?? SHOP_UI_PRESETS[0]!;
}

/** 구 template_id → ui 프리셋 */
export function uiFromLegacyTemplateId(templateId: string | null | undefined): ShopUiPresetId {
  if (templateId === "brand-story") return "brand";
  if (templateId === "b2b-intro") return "b2b";
  return "minimal";
}

export function legacyTemplateIdFromUi(uiId: ShopUiPresetId): string {
  return getUiPreset(uiId).legacyTemplateId;
}

export function isColorPresetId(id: string): id is ShopColorPresetId {
  return SHOP_COLOR_PRESETS.some((p) => p.id === id);
}

export function isFontPresetId(id: string): id is ShopFontPresetId {
  return SHOP_FONT_PRESETS.some((p) => p.id === id);
}

export function isUiPresetId(id: string): id is ShopUiPresetId {
  return SHOP_UI_PRESETS.some((p) => p.id === id);
}
