import { NextResponse } from "next/server";
import { rateLimit, tooManyRequests } from "@/lib/api-guard";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  fetchApplicationCountsByPosition,
  getEffectiveRecruitmentSlots,
} from "@/lib/project-application-positions";

type ProjectRow = Pick<
  Database["public"]["Tables"]["projects"]["Row"],
  "id" | "team_leader_id" | "recruitment_status"
>;

/**
 * POST: 프로젝트 지원 신청
 * - applications 테이블에 저장 (tech_stack·role·message, status: pending)
 * - 팀장 알림: DB 트리거 `notify_leader_on_application_pending` (마이그레이션)에서 생성
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: projectId } = await params;
  if (!projectId) {
    return NextResponse.json({ error: "Project ID required" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  // 사용자당 10분 윈도우 요청 제한 (남용·중복 클릭 방지)
  const limited = await rateLimit(`project-apply:${user.id}`, 20, 10 * 60 * 1000);
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  let body: { motivation?: string; role?: string; techStack?: string; agreeShareProfile?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const motivation = typeof body.motivation === "string" ? body.motivation.trim() : "";
  if (!motivation) {
    return NextResponse.json({ error: "지원 동기를 입력해주세요." }, { status: 400 });
  }

  if (!body.agreeShareProfile) {
    return NextResponse.json(
      { error: "프로필·포트폴리오 공유에 동의해주세요." },
      { status: 400 }
    );
  }

  const techStackRaw =
    typeof body.techStack === "string"
      ? body.techStack.trim()
      : typeof body.role === "string"
        ? body.role.trim()
        : "";
  if (!techStackRaw) {
    return NextResponse.json({ error: "모집 중인 직군(포지션)을 선택해주세요." }, { status: 400 });
  }

  // 프로젝트 및 팀장 조회
  const { data, error: projectError } = await supabase
    .from("projects")
    .select("id, team_leader_id, recruitment_status")
    .eq("id", projectId)
    .single();

  const project = data as ProjectRow | null;
  if (projectError || !project) {
    return NextResponse.json({ error: "프로젝트를 찾을 수 없습니다." }, { status: 404 });
  }

  if (project.team_leader_id === user.id) {
    return NextResponse.json(
      { error: "팀장 본인은 지원할 수 없습니다." },
      { status: 403 }
    );
  }

  const slots = getEffectiveRecruitmentSlots(project.recruitment_status);
  const matchedSlot = slots.find((s) => s.role === techStackRaw);
  if (!matchedSlot) {
    return NextResponse.json(
      { error: "선택한 포지션이 직군별 모집 설정과 일치하지 않습니다." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const statsClient = admin ?? supabase;
  const { accepted, pending } = await fetchApplicationCountsByPosition(statsClient, projectId);
  const taken = (accepted[techStackRaw] ?? 0) + (pending[techStackRaw] ?? 0);
  if (taken >= matchedSlot.total) {
    return NextResponse.json(
      { error: "해당 포지션은 모집 정원이 찼습니다. 다른 포지션을 선택해 주세요." },
      { status: 400 }
    );
  }

  // 이미 지원했는지 확인 — RLS로 본인 행이 안 보이면 중복 INSERT가 나갈 수 있어 service role(있으면)으로 조회
  const dbRead = admin ?? supabase;
  const { data: existingRaw } = await dbRead
    .from("applications")
    .select("id, status")
    .eq("project_id", projectId)
    .eq("applicant_id", user.id)
    .maybeSingle();

  const existing = existingRaw as { id: string; status: string } | null;

  if (existing) {
    if (existing.status === "pending") {
      return NextResponse.json(
        { error: "이미 신청한 프로젝트입니다. 승인을 기다려 주세요." },
        { status: 409 }
      );
    }
    if (existing.status === "accepted") {
      return NextResponse.json({ error: "이미 이 프로젝트 팀원입니다." }, { status: 409 });
    }
    if (existing.status === "rejected" || existing.status === "canceled") {
      const updatePayload = {
        status: "pending" as const,
        message: motivation,
        role: techStackRaw,
        tech_stack: techStackRaw,
        rejection_reason: null as string | null,
      };
      const writeClient = admin ?? supabase;
      const { error: reapplyError } = await writeClient
        .from("applications")
        // @ts-expect-error Supabase client incorrectly infers 'never' for applications.update()
        .update(updatePayload)
        .eq("id", existing.id);

      if (reapplyError) {
        return NextResponse.json(
          { error: reapplyError.message || "재신청 저장에 실패했습니다." },
          { status: 500 }
        );
      }
      revalidatePath(`/projects/${projectId}`);
      return NextResponse.json({ ok: true, reapplied: true });
    }
    return NextResponse.json({ error: "이미 지원했습니다." }, { status: 409 });
  }

  // applications 삽입
  const insertPayload: {
    project_id: string;
    applicant_id: string;
    message: string;
    status: "pending";
    role: string;
    tech_stack: string;
  } = {
    project_id: projectId,
    applicant_id: user.id,
    message: motivation,
    status: "pending",
    role: techStackRaw,
    tech_stack: techStackRaw,
  };

  const writeClient = admin ?? supabase;
  // @ts-expect-error Supabase client incorrectly infers 'never' for applications.insert()
  const { error: insertError } = await writeClient.from("applications").insert(insertPayload);

  if (insertError) {
    const code = (insertError as { code?: string }).code;
    if (code === "23505") {
      return NextResponse.json(
        { error: "이미 신청한 프로젝트입니다. 승인을 기다려 주세요." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: insertError.message || "지원 저장에 실패했습니다." },
      { status: 500 }
    );
  }

  // 리더 알림: DB 트리거 notify_leader_on_application_pending (마이그레이션)에서 생성.
  // service role 없을 때도 동작하도록 앱에서 notifications INSERT 제거.

  revalidatePath(`/projects/${projectId}`);
  return NextResponse.json({ ok: true });
}
