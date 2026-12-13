import { describe, expect, it } from "vitest";
import { parseRecruitmentStatus } from "./recruitment-validation";

describe("parseRecruitmentStatus", () => {
  it("값이 없으면 빈 배열", () => {
    expect(parseRecruitmentStatus(undefined)).toEqual([]);
    expect(parseRecruitmentStatus(null)).toEqual([]);
  });

  it("허용 필드만 통과시키고 알 수 없는 필드는 제거", () => {
    const rows = parseRecruitmentStatus([
      { role: " 프론트엔드 ", count: 2, total: 3, filled: 1, status: "urgent", evil: "x" },
    ]);
    expect(rows).toEqual([{ role: "프론트엔드", count: 2, total: 3, filled: 1, status: "urgent" }]);
  });

  it("범위를 벗어난 숫자·알 수 없는 상태는 무시", () => {
    const [row] = parseRecruitmentStatus([{ role: "백엔드", count: 1000, status: "hacked" }]);
    expect(row).toEqual({ role: "백엔드" });
  });

  it("배열이 아니거나 항목이 객체가 아니면 오류", () => {
    expect(() => parseRecruitmentStatus("x")).toThrow();
    expect(() => parseRecruitmentStatus(["x"])).toThrow();
    expect(() => parseRecruitmentStatus([{ role: "" }])).toThrow();
  });

  it("역할 최대 개수 초과 시 오류", () => {
    const many = Array.from({ length: 13 }, (_, i) => ({ role: `r${i}` }));
    expect(() => parseRecruitmentStatus(many)).toThrow("최대");
  });
});
