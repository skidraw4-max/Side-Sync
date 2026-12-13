import { describe, expect, it } from "vitest";
import { optionalString, rateLimit, requiredString, stringArray } from "./api-guard";

describe("문자열 검증", () => {
  it("requiredString: 공백 제거 후 반환, 비어 있으면 오류", () => {
    expect(requiredString("  hi  ", "제목", 10)).toBe("hi");
    expect(() => requiredString("   ", "제목", 10)).toThrow("제목");
    expect(() => requiredString(undefined, "제목", 10)).toThrow();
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

describe("rateLimit", () => {
  it("한도까지는 허용하고 초과하면 retryAfter 를 돌려준다", () => {
    const key = `test:${Math.random()}`;
    expect(rateLimit(key, 2, 60_000).ok).toBe(true);
    expect(rateLimit(key, 2, 60_000).ok).toBe(true);
    const third = rateLimit(key, 2, 60_000);
    expect(third.ok).toBe(false);
    if (!third.ok) expect(third.retryAfterSec).toBeGreaterThan(0);
  });

  it("키가 다르면 서로 영향이 없다", () => {
    const a = `a:${Math.random()}`;
    const b = `b:${Math.random()}`;
    rateLimit(a, 1, 60_000);
    expect(rateLimit(a, 1, 60_000).ok).toBe(false);
    expect(rateLimit(b, 1, 60_000).ok).toBe(true);
  });
});
