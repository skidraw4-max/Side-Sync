import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Database, RecruitmentStatusRow } from "@/types/database";
import {
  badRequest,
  optionalString,
  rateLimit,
  readJsonObject,
  requiredString,
  stringArray,
  tooManyRequests,
} from "@/lib/api-guard";

const MAX_ROLES = 12;

/** recruitment_status 배열 검증·정규화 (허용 필드만 통과) */
function parseRecruitmentStatus(value: unknown): RecruitmentStatusRow[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new Error("모집 역할 형식이 올바르지 않습니다.");
  if (value.length > MAX_ROLES) throw new Error(`모집 역할은 최대 ${MAX_ROLES}개까지 입력할 수 있습니다.`);

  const num = (v: unknown): number | undefined =>
    typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 99 ? Math.floor(v) : undefined;

  return value.map((raw) => {
    if (!raw || typeof raw !== "object") throw new Error("모집 역할 항목 형식이 올바르지 않습니다.");
    const r = raw as Record<string, unknown>;
    const role = requiredString(r.role, "모집 역할 이름", 60);
    const row: RecruitmentStatusRow = { role };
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

/**
 * POST /api/projects — 프로젝트 생성 (서버에서 세션·RLS 일관 적용)
 * 클라이언트 직접 insert가 멈추는 환경(Vercel 등) 대비
 */
export async function POST(request: Request) {
  const body = await readJsonObject(request);
  if (!body) return badRequest("Invalid JSON");

  let parsed: {
    title: string;
    description: string | null;
    goal: string | null;
    tech_stack: string[];
    recruitment_status: RecruitmentStatusRow[];
  };
  try {
    parsed = {
      title: requiredString(body.title, "프로젝트 제목", 120),
      description: optionalString(body.description, "프로젝트 소개", 10000) || null,
      goal: optionalString(body.goal, "프로젝트 목표", 2000) || null,
      tech_stack: stringArray(body.tech_stack, "기술 스택", 30, 40),
      recruitment_status: parseRecruitmentStatus(body.recruitment_status),
    };
  } catch (e) {
    return badRequest(e instanceof Error ? e.message : "입력값이 올바르지 않습니다.");
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) {
    console.error("[api/projects POST] getUser:", authError);
    return NextResponse.json(
      { error: `인증 확인 실패: ${authError.message}` },
      { status: 401 }
    );
  }
  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  // 사용자당 10분에 5개까지 (도배 방지)
  const limited = rateLimit(`project-create:${user.id}`, 5, 10 * 60 * 1000);
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  const row: Database["public"]["Tables"]["projects"]["Insert"] = {
    title: parsed.title,
    description: parsed.description,
    goal: parsed.goal,
    tech_stack: parsed.tech_stack,
    manner_temp_target: "36.5",
    team_leader_id: user.id,
    recruitment_status: parsed.recruitment_status.length > 0 ? parsed.recruitment_status : null,
    status: "hiring",
  };

  const { data, error } = await (supabase as any)
    .from("projects")
    .insert(row)
    .select("id")
    .single();

  if (error) {
    console.error("[api/projects POST] insert:", error);
    return NextResponse.json(
      { error: error.message || "프로젝트 저장에 실패했습니다." },
      { status: 500 }
    );
  }

  const id = (data as { id: string } | null)?.id;
  if (!id) {
    return NextResponse.json({ error: "저장 결과를 확인할 수 없습니다." }, { status: 500 });
  }

  return NextResponse.json({ id });
}
