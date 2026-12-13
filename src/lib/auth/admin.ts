import type { User } from "@supabase/supabase-js";

/** 플랫폼 기본 운영자 (코드 기본값). 추가 운영자는 PLATFORM_ADMIN_EMAILS(서버 env)로 확장 */
export const DEFAULT_ADMIN_EMAILS: readonly string[] = ["skidraw4@gmail.com"];

/** app_metadata.role 값 중 운영자로 인정하는 역할 */
const ADMIN_ROLES = new Set(["admin", "side_shop_admin"]);

function envEmails(): string[] {
  // 서버에서만 값이 존재 (NEXT_PUBLIC 아님). 클라이언트에서는 빈 배열 → UI 표시용 판단만 기본값 사용
  return [process.env.PLATFORM_ADMIN_EMAILS, process.env.SIDE_SHOP_ADMIN_EMAILS]
    .flatMap((v) => v?.split(",") ?? [])
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * 운영자 판별 단일 기준 (공지 관리·Side Shop 운영 공용).
 * 1) app_metadata.role 이 admin / side_shop_admin
 * 2) 기본 운영자 이메일 또는 env 허용 이메일
 *
 * 권한 검증은 반드시 서버(API/서버 컴포넌트)에서 수행하고, 클라이언트 판별은 UI 노출용으로만 사용합니다.
 */
export function isPlatformAdmin(user: User | null | undefined): boolean {
  if (!user) return false;

  const role = user.app_metadata?.role;
  if (typeof role === "string" && ADMIN_ROLES.has(role)) return true;

  const email = (user.email ?? "").toLowerCase().trim();
  if (!email) return false;

  return DEFAULT_ADMIN_EMAILS.includes(email) || envEmails().includes(email);
}
