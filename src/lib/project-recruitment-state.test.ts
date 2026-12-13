import { describe, expect, it } from "vitest";
import { inferProjectRecruitmentState, normalizeRawProjectStatus } from "./project-recruitment-state";

describe("normalizeRawProjectStatus", () => {
  it("레거시 값을 정규화한다", () => {
    expect(normalizeRawProjectStatus("Complete")).toBe("completed");
    expect(normalizeRawProjectStatus("active")).toBe("ongoing");
    expect(normalizeRawProjectStatus(null)).toBe("");
  });
});

describe("inferProjectRecruitmentState", () => {
  it("완료된 프로젝트는 closed", () => {
    expect(inferProjectRecruitmentState("completed", [])).toBe("closed");
  });

  it("급구 역할이 하나라도 있으면 urgent", () => {
    expect(
      inferProjectRecruitmentState("hiring", [
        { role: "A", total: 1, filled: 0 },
        { role: "B", status: "urgent" },
      ])
    ).toBe("urgent");
  });

  it("모든 역할이 가득 차면 full", () => {
    expect(
      inferProjectRecruitmentState("hiring", [
        { role: "A", total: 2, filled: 2 },
        { role: "B", total: 1, filled: 1 },
      ])
    ).toBe("full");
  });

  it("빈 자리가 남았거나 정보가 없으면 recruiting", () => {
    expect(inferProjectRecruitmentState("hiring", [{ role: "A", total: 2, filled: 1 }])).toBe(
      "recruiting"
    );
    expect(inferProjectRecruitmentState("hiring", null)).toBe("recruiting");
  });
});
