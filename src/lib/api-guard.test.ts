import { describe, expect, it } from "vitest";
import {
  isDateString,
  isUuid,
  optionalString,
  rateLimit,
  requiredString,
  stringArray,
} from "./api-guard";

describe("문자열 검증", () => {
  it("requiredString: 공백 제거 후 반환, 비어 있으면 오류", () => {
    expect(requiredString("  hi  ", "제목", 10)).toBe("hi");
    expect(() => requiredString("   ", "제목", 10)).toThrow("제목");
    expect(() => requiredString(undefined, "제목", 10)).toThrow();
  });

  it("requiredString: 최소 길이 검증", () => {
    expect(() => requiredString("ab", "제목", 10, 3)).toThrow("3자 이상");
    expect(requiredString("abc", "제목", 10, 3)).toBe("abc");
  });

  it("최대 길이를 넘으면 오류, 문자열이 아니면 오류", () => {
    expect(() => requiredString("abcdef", "제목", 5)).toThrow("5자");
    expect(() => optionalString(123, "소개", 5)).toThrow();
    expect(optionalString(undefined, "소개", 5)).toBeUndefined();
  });

  it("stringArray: 중복·빈 항목 제거, 개수·타입 제한", () => {
    expect(stringArray([" a ", "a", "", "b"], "스택", 5, 10)).toEqual(["a", "b"]);
    expect(stringArray(undefined, "스택", 5, 10)).toEqual([]);
    expect(() => stringArray("a", "스택", 5, 10)).toThrow();
    expect(() => stringArray([1], "스택", 5, 10)).toThrow();
    expect(() => stringArray(["a", "b", "c"], "스택", 2, 10)).toThrow("최대 2개");
  });
});

describe("형식 검증", () => {
  it("isUuid", () => {
    expect(isUuid("b6bf7139-290b-4d31-a27e-4d5c82a5fa4e")).toBe(true);
    expect(isUuid("__role_dev")).toBe(false);
    expect(isUuid(123)).toBe(false);
  });

  it("isDateString: 날짜·ISO 만 허용", () => {
    expect(isDateString("2026-12-31")).toBe(true);
    expect(isDateString("2026-12-31T10:00:00Z")).toBe(true);
    expect(isDateString("2026-13-45")).toBe(false);
    expect(isDateString("내일")).toBe(false);
    expect(isDateString(null)).toBe(false);
  });
});

describe("rateLimit (인메모리 폴백)", () => {
  it("한도까지는 허용하고 초과하면 retryAfter 를 돌려준다", async () => {
    const key = `test:${Math.random()}`;
    expect((await rateLimit(key, 2, 60_000)).ok).toBe(true);
    expect((await rateLimit(key, 2, 60_000)).ok).toBe(true);
    const third = await rateLimit(key, 2, 60_000);
    expect(third.ok).toBe(false);
    if (!third.ok) expect(third.retryAfterSec).toBeGreaterThan(0);
  });

  it("키가 다르면 서로 영향이 없다", async () => {
    const a = `a:${Math.random()}`;
    const b = `b:${Math.random()}`;
    await rateLimit(a, 1, 60_000);
    expect((await rateLimit(a, 1, 60_000)).ok).toBe(false);
    expect((await rateLimit(b, 1, 60_000)).ok).toBe(true);
  });
});
