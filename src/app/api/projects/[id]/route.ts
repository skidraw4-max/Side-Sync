import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";
import {
  badRequest,
  optionalString,
  rateLimit,
  readJsonObject,
  stringArray,
  tooManyRequests,
} from "@/lib/api-guard";
import { parseRecruitmentStatus } from "@/lib/api/recruitment-validation";
import { revalidatePublicProjects } from "@/lib/revalidate-projects";

const MIN_TITLE_LENGTH = 3;

/**
 * PATCH /api/projects/[id] — 팀 리더만 프로젝트 수정
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: projectId } = await params;
  if (!projectId) {
    return NextResponse.json({ error: "Project ID required" }, { status: 400 });
  }

  const body = await readJsonObject(request);
  if (!body) return badRequest("Invalid JSON");

  const patch: Database["public"]["Tables"]["projects"]["Update"] = {};
  try {
    if (body.title !== undefined) {
      const title = optionalString(body.title, "프로젝트 제목", 120);
      if (!title) throw new Error("프로젝트 제목을 입력해주세요.");
      if (title.length < MIN_TITLE_LENGTH) {
        throw new Error(`프로젝트 제목은 ${MIN_TITLE_LENGTH}자 이상이어야 합니다.`);
      }
      patch.title = title;
    }
    if (body.description !== undefined) {
      patch.description = optionalString(body.description, "프로젝트 소개", 10000) || null;
    }
    if (body.goal !== undefined) {
      patch.goal = optionalString(body.goal, "프로젝트 목표", 2000) || null;
    }
    if (body.tech_stack !== undefined) {
      patch.tech_stack = stringArray(body.tech_stack, "기술 스택", 30, 40);
    }
    if (body.recruitment_status !== undefined) {
      const rows = parseRecruitmentStatus(body.recruitment_status);
      patch.recruitment_status = rows.length > 0 ? rows : null;
    }
  } catch (e) {
    return badRequest(e instanceof Error ? e.message : "입력값이 올바르지 않습니다.");
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "수정할 내용이 없습니다." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const limited = await rateLimit(`project-update:${user.id}`, 60, 10 * 60 * 1000);
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  const { data: project, error: fetchErr } = await supabase
    .from("projects")
    .select("id, team_leader_id")
    .eq("id", projectId)
    .single();

  if (fetchErr || !project) {
    return NextResponse.json({ error: "프로젝트를 찾을 수 없습니다." }, { status: 404 });
  }

  const row = project as { id: string; team_leader_id: string | null };
  if (row.team_leader_id !== user.id) {
    return NextResponse.json({ error: "수정 권한이 없습니다." }, { status: 403 });
  }

  // updated_at은 일부 환경에서 projects 테이블에 없어 PostgREST 스키마 캐시 오류가 날 수 있어 제외합니다.
  const { error: updateErr } = await (supabase as any)
    .from("projects")
    .update(patch)
    .eq("id", projectId);

  if (updateErr) {
    console.error("[api/projects PATCH]", updateErr);
    return NextResponse.json(
      { error: updateErr.message || "저장에 실패했습니다." },
      { status: 500 }
    );
  }

  revalidatePublicProjects(projectId);

  return NextResponse.json({ ok: true, id: projectId });
}
