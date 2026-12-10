import { SIDE_SHOP_TEMPLATES } from "@/lib/side-shop/constants";
import { uiFromLegacyTemplateId } from "@/lib/side-shop/presets";
import {
  buildComboPreviewContent,
  type ShopSiteContent,
} from "@/lib/side-shop/site-content";

/** @deprecated 구 단일 템플릿 id → 조합 샘플 (하위호환) */
export function buildConceptSample(templateId: string): ShopSiteContent | null {
  if (!SIDE_SHOP_TEMPLATES.some((t) => t.id === templateId)) return null;
  const ui = uiFromLegacyTemplateId(templateId);
  return buildComboPreviewContent({
    color_preset_id: "navy-blue",
    font_preset_id: "pretendard",
    ui_preset_id: ui,
  });
}

export function isValidConceptTemplateId(id: string): boolean {
  return SIDE_SHOP_TEMPLATES.some((t) => t.id === id);
}
