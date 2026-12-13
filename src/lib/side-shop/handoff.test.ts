import { describe, expect, it } from "vitest";
import {
  EMPTY_HANDOFF_CHECKLIST,
  isHandoffChecklistComplete,
  parseHandoffChecklist,
} from "./handoff";

describe("handoff checklist", () => {
  it("잘못된 입력은 모두 false 로 정규화한다", () => {
    expect(parseHandoffChecklist(null)).toEqual(EMPTY_HANDOFF_CHECKLIST);
    expect(parseHandoffChecklist("x")).toEqual(EMPTY_HANDOFF_CHECKLIST);
    expect(parseHandoffChecklist({ login: "true", main: 1, brand: undefined })).toEqual(
      EMPTY_HANDOFF_CHECKLIST
    );
  });

  it("true 인 항목만 반영한다", () => {
    expect(parseHandoffChecklist({ login: true, main: false, brand: true })).toEqual({
      login: true,
      main: false,
      brand: true,
    });
  });

  it("세 항목이 모두 true 일 때만 완료", () => {
    expect(isHandoffChecklistComplete({ login: true, main: true, brand: true })).toBe(true);
    expect(isHandoffChecklistComplete({ login: true, main: true, brand: false })).toBe(false);
    expect(isHandoffChecklistComplete(EMPTY_HANDOFF_CHECKLIST)).toBe(false);
  });
});
