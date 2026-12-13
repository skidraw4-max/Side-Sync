import { describe, expect, it } from "vitest";
import { SIDE_SHOP_APPLICATION_STATUSES } from "./constants";
import { SHOP_ACTION_ALLOWED_FROM, shopTransitionError, type ShopStatusAction } from "./transitions";

describe("Side Shop 상태 전이", () => {
  it("정상 흐름: 제출 → 검토 → 승인 → 게시", () => {
    expect(shopTransitionError("in_review", "submitted")).toBeNull();
    expect(shopTransitionError("approve", "in_review")).toBeNull();
    expect(shopTransitionError("publish", "preview_ready")).toBeNull();
  });

  it("게시 후 수정: 게시본에 보완 요청, 재게시 가능", () => {
    expect(shopTransitionError("needs_revision", "published")).toBeNull();
    expect(shopTransitionError("publish", "published")).toBeNull();
  });

  it("초안은 어떤 운영자 액션도 받을 수 없다", () => {
    (Object.keys(SHOP_ACTION_ALLOWED_FROM) as ShopStatusAction[]).forEach((action) => {
      expect(shopTransitionError(action, "draft")).not.toBeNull();
    });
  });

  it("반려된 신청은 승인·게시할 수 없다", () => {
    expect(shopTransitionError("approve", "rejected")).not.toBeNull();
    expect(shopTransitionError("publish", "rejected")).not.toBeNull();
  });

  it("미리보기 없이는 게시할 수 없다", () => {
    for (const s of ["submitted", "in_review", "generating", "generation_failed", "needs_revision"]) {
      expect(shopTransitionError("publish", s)).not.toBeNull();
    }
  });

  it("멈춘 생성(generating)·실패(generation_failed)는 재승인으로 복구 가능", () => {
    expect(shopTransitionError("approve", "generating")).toBeNull();
    expect(shopTransitionError("approve", "generation_failed")).toBeNull();
  });

  it("허용 상태 목록은 모두 유효한 상태값이다", () => {
    const valid = new Set<string>(SIDE_SHOP_APPLICATION_STATUSES);
    Object.values(SHOP_ACTION_ALLOWED_FROM).forEach((list) =>
      list.forEach((s) => expect(valid.has(s)).toBe(true))
    );
  });

  it("알 수 없는 상태는 거부", () => {
    expect(shopTransitionError("approve", undefined)).not.toBeNull();
    expect(shopTransitionError("approve", "bogus")).not.toBeNull();
  });
});
