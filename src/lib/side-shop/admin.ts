import type { User } from "@supabase/supabase-js";
import { DEFAULT_ADMIN_EMAILS, isPlatformAdmin } from "@/lib/auth/admin";

/** 기본 운영자 (공지 관리와 동일 계정) */
export const SIDE_SHOP_DEFAULT_ADMIN_EMAILS = DEFAULT_ADMIN_EMAILS;

/** Side Shop 운영자 여부 — 플랫폼 운영자 기준과 동일 */
export function isSideShopAdmin(user: User | null | undefined): boolean {
  return isPlatformAdmin(user);
}
