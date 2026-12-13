import { afterEach, describe, expect, it } from "vitest";
import type { User } from "@supabase/supabase-js";
import { isPlatformAdmin } from "./admin";

const makeUser = (over: Partial<User>): User =>
  ({ id: "u1", app_metadata: {}, user_metadata: {}, aud: "authenticated", created_at: "", ...over }) as User;

afterEach(() => {
  delete process.env.PLATFORM_ADMIN_EMAILS;
});

describe("isPlatformAdmin", () => {
  it("비로그인은 false", () => {
    expect(isPlatformAdmin(null)).toBe(false);
    expect(isPlatformAdmin(undefined)).toBe(false);
  });

  it("기본 운영자 이메일(대소문자 무시)은 true", () => {
    expect(isPlatformAdmin(makeUser({ email: "SKIDRAW4@gmail.com" }))).toBe(true);
  });

  it("app_metadata.role 이 admin / side_shop_admin 이면 true", () => {
    expect(isPlatformAdmin(makeUser({ email: "a@b.c", app_metadata: { role: "admin" } }))).toBe(true);
    expect(
      isPlatformAdmin(makeUser({ email: "a@b.c", app_metadata: { role: "side_shop_admin" } }))
    ).toBe(true);
  });

  it("일반 사용자는 false, user_metadata 로는 승격되지 않는다", () => {
    expect(isPlatformAdmin(makeUser({ email: "a@b.c" }))).toBe(false);
    expect(
      isPlatformAdmin(makeUser({ email: "a@b.c", user_metadata: { role: "admin" } }))
    ).toBe(false);
  });

  it("env 허용 이메일을 인식한다", () => {
    process.env.PLATFORM_ADMIN_EMAILS = "ops@example.com, other@example.com";
    expect(isPlatformAdmin(makeUser({ email: "ops@example.com" }))).toBe(true);
  });
});
