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
import { parseRecruitmentStatus } from "@/lib/api/recruitment-validation";
import { revalidatePublicProjects } from "@/lib/revalidate-projects";

/** 프로젝트 제목 최소 글자 수 (의미 없는 한두 글자 등록 방지) */
const MIN_TITLE_LENGTH = 3;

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
      title: requiredString(body.title, "프로젝트 제목", 120, MIN_TITLE_LENGTH),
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
  const limited = await rateLimit(`project-create:${user.id}`, 5, 10 * 60 * 1000);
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

  // 홈 카드·sitemap 즉시 반영
  revalidatePublicProjects(id);

  return NextResponse.json({ id });
}
