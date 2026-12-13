import type { RecruitmentStatusRow } from "@/types/database";
import { optionalString, requiredString } from "@/lib/api-guard";

export const MAX_RECRUITMENT_ROLES = 12;

/** recruitment_status 배열 검증·정규화 (허용 필드만 통과). 형식 오류 시 Error */
export function parseRecruitmentStatus(value: unknown): RecruitmentStatusRow[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new Error("모집 역할 형식이 올바르지 않습니다.");
  if (value.length > MAX_RECRUITMENT_ROLES) {
    throw new Error(`모집 역할은 최대 ${MAX_RECRUITMENT_ROLES}개까지 입력할 수 있습니다.`);
  }

  const num = (v: unknown): number | undefined =>
    typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 99 ? Math.floor(v) : undefined;

  return value.map((raw) => {
    if (!raw || typeof raw !== "object") throw new Error("모집 역할 항목 형식이 올바르지 않습니다.");
    const r = raw as Record<string, unknown>;
    const row: RecruitmentStatusRow = { role: requiredString(r.role, "모집 역할 이름", 60) };
    const roleKey = optionalString(r.roleKey, "역할 키", 60);
    if (roleKey) row.roleKey = roleKey;
    const count = num(r.count);
    if (count !== undefined) row.count = count;
    const total = num(r.total);
    if (total !== undefined) row.total = total;
    const filled = num(r.filled);
    if (filled !== undefined) row.filled = filled;
    if (r.status === "recruiting" || r.status === "urgent") row.status = r.status;
    return row;
  });
}
