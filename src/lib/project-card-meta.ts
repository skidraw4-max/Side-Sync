import type { RecruitmentStatusRow } from "@/types/database";

/** recruitment_status에서 모집 역할 라벨 추출 (DB에 있는 값만) */
export function extractRecruitmentRoles(
  recruitmentStatus: RecruitmentStatusRow[] | null | undefined,
  limit = 4
): string[] {
  if (!Array.isArray(recruitmentStatus)) return [];
  const roles: string[] = [];
  for (const row of recruitmentStatus) {
    const role = typeof row.role === "string" ? row.role.trim() : "";
    if (!role || roles.includes(role)) continue;
    roles.push(role);
    if (roles.length >= limit) break;
  }
  return roles;
}

/** duration_months → 표시 문구 (값 있을 때만) */
export function formatDurationMonths(
  months: number | null | undefined
): string | null {
  if (typeof months !== "number" || !Number.isFinite(months) || months <= 0) {
    return null;
  }
  const n = Math.round(months);
  return `예상 ${n}개월`;
}
