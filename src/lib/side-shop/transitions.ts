import type { SideShopApplicationStatus } from "@/lib/side-shop/constants";

/** 상태를 바꾸는 운영자 액션 (메일·체크리스트 등 상태 불변 액션은 제외) */
export type ShopStatusAction = "in_review" | "approve" | "needs_revision" | "reject" | "publish";

/**
 * 액션별로 허용되는 현재 상태.
 * - 잘못된 순서(예: 반려된 신청 게시, 초안 승인)를 서버에서 차단합니다.
 * - generating 은 서버리스 타임아웃으로 멈춘 경우 재시도(approve)를 허용합니다.
 */
export const SHOP_ACTION_ALLOWED_FROM: Record<ShopStatusAction, readonly SideShopApplicationStatus[]> = {
  in_review: ["submitted", "in_review"],
  approve: ["submitted", "in_review", "generating", "generation_failed", "preview_ready"],
  needs_revision: ["submitted", "in_review", "preview_ready", "generation_failed", "published"],
  reject: ["submitted", "in_review", "preview_ready", "generation_failed"],
  publish: ["preview_ready", "published"],
};

const ACTION_LABEL: Record<ShopStatusAction, string> = {
  in_review: "검토 시작",
  approve: "승인",
  needs_revision: "보완 요청",
  reject: "반려",
  publish: "게시",
};

/** 허용되면 null, 아니면 운영자에게 보여줄 오류 메시지 */
export function shopTransitionError(
  action: ShopStatusAction,
  current: SideShopApplicationStatus | string | null | undefined
): string | null {
  const allowed = SHOP_ACTION_ALLOWED_FROM[action] as readonly string[];
  if (current && allowed.includes(current)) return null;
  return `현재 상태(${current ?? "알 수 없음"})에서는 ${ACTION_LABEL[action]}을(를) 할 수 없습니다.`;
}
