import type { User } from "@supabase/supabase-js";

/** 기본 운영자 (공지 관리와 동일 계정) */
export const SIDE_SHOP_DEFAULT_ADMIN_EMAILS = ["skidraw4@gmail.com"] as const;

/**
 * Side Shop 운영자 여부.
 * - app_metadata.role === side_shop_admin
 * - 또는 허용 이메일(코드·SIDE_SHOP_ADMIN_EMAILS env)
 */
export function isSideShopAdmin(user: User | null | undefined): boolean {
  if (!user) return false;

  const role = user.app_metadata?.role;
  if (role === "side_shop_admin") return true;

  const email = (user.email ?? "").toLowerCase().trim();
  if (!email) return false;

  if (SIDE_SHOP_DEFAULT_ADMIN_EMAILS.includes(email as (typeof SIDE_SHOP_DEFAULT_ADMIN_EMAILS)[number])) {
    return true;
  }

  const fromEnv =
    process.env.SIDE_SHOP_ADMIN_EMAILS?.split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean) ?? [];

  return fromEnv.includes(email);
}
