import { describe, expect, it } from "vitest";
import { safeInternalPath } from "./safe-internal-path";

describe("safeInternalPath", () => {
  it("내부 경로는 그대로 반환한다", () => {
    expect(safeInternalPath("/projects/abc?apply=1")).toBe("/projects/abc?apply=1");
  });

  it("없거나 외부·프로토콜 상대 경로는 폴백한다", () => {
    expect(safeInternalPath(undefined)).toBe("/projects");
    expect(safeInternalPath("https://evil.example")).toBe("/projects");
    expect(safeInternalPath("//evil.example")).toBe("/projects");
  });
});
