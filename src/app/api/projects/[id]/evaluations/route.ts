import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";
import { createAdminClient } from "@/lib/supabase/admin";
import { mannerTempTargetForDb } from "@/lib/manner-temp-db";
import { isUuid, rateLimit, tooManyRequests } from "@/lib/api-guard";

type ProjectRow = Pick<
  Database["public"]["Tables"]["projects"]["Row"],
  "id" | "team_leader_id" | "status"
>;

/**
 * POST: 상호 평가 제출
 * - peer_evaluations에 저장 (중복 방지: UNIQUE)
 * - evaluatee의 manner_temp 업데이트 (36.5 + sum(모든 리뷰 score))
 * - manner_temp > 40이면 '열정적인 협업자' 배지 부여
 */
const QUICK_FEEDBACK_SCORES: Record<string, number> = {
  "시간을 잘 지켜요": 0.3,
  "답장이 빨라요": 0.2,
  "연락이 안 돼요": -0.3,
  "중도 하차했어요": -0.5,
};

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: projectId } = await params;
  if (!projectId) {
    return NextResponse.json({ error: "Project ID required" }, { status: 400 });
  }

  const supabase = await createClient();
  const admin = createAdminClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  let body: { evaluatee_id?: unknown; quick_feedback?: unknown; additional_feedback?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const evaluateeId = typeof body.evaluatee_id === "string" ? body.evaluatee_id.trim() : "";
  if (!isUuid(evaluateeId)) {
    return NextResponse.json({ error: "evaluatee_id가 필요합니다." }, { status: 400 });
  }

  const limited = await rateLimit(`peer-eval:${user.id}`, 30, 10 * 60 * 1000);
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  if (evaluateeId === user.id) {
    return NextResponse.json({ error: "자기 자신을 평가할 수 없습니다." }, { status: 400 });
  }

  // 정의된 빠른 피드백 키만 허용 (임의 문자열 저장 방지)
  const quickFeedback = (Array.isArray(body.quick_feedback) ? body.quick_feedback : []).filter(
    (k): k is string => typeof k === "string" && k in QUICK_FEEDBACK_SCORES
  );
  const additionalFeedback =
    typeof body.additional_feedback === "string" ? body.additional_feedback.trim() : null;
  if (additionalFeedback && additionalFeedback.length > 1000) {
    return NextResponse.json({ error: "추가 의견은 1000자 이하여야 합니다." }, { status: 400 });
  }

  let score = 0;
  quickFeedback.forEach((key) => {
    const delta = QUICK_FEEDBACK_SCORES[key];
    if (typeof delta === "number") score += delta;
  });
  score = Math.max(-0.5, Math.min(0.5, score));

  const { data } = await supabase
    .from("projects")
    .select("id, team_leader_id, status")
    .eq("id", projectId)
    .single();

  const project = data as ProjectRow | null;
  if (!project) {
    return NextResponse.json({ error: "프로젝트를 찾을 수 없습니다." }, { status: 404 });
  }

  if (project.status !== "completed") {
    return NextResponse.json({ error: "종료된 프로젝트만 평가할 수 있습니다." }, { status: 400 });
  }

  const isLeader = project.team_leader_id === user.id;
  const { data: acceptedApp } = await supabase
    .from("applications")
    .select("id")
    .eq("project_id", projectId)
    .eq("applicant_id", user.id)
    .eq("status", "accepted")
    .maybeSingle();

  if (!isLeader && !acceptedApp) {
    return NextResponse.json({ error: "이 프로젝트의 팀원만 평가할 수 있습니다." }, { status: 403 });
  }

  const isEvaluateeLeader = evaluateeId === project.team_leader_id;
  const { data: evalApp } = await supabase
    .from("applications")
    .select("id")
    .eq("project_id", projectId)
    .eq("applicant_id", evaluateeId)
    .eq("status", "accepted")
    .maybeSingle();
  const isEvaluateeMember = isEvaluateeLeader || !!evalApp;
  if (!isEvaluateeMember) {
    return NextResponse.json({ error: "피평가는 이 프로젝트 팀원이어야 합니다." }, { status: 400 });
  }

  // @ts-expect-error Supabase client infers 'never' for peer_evaluations.insert with custom Database type
  const { error: insertError } = await supabase.from("peer_evaluations").insert({
    project_id: projectId,
    evaluator_id: user.id,
    evaluatee_id: evaluateeId,
    score,
    quick_feedback: quickFeedback,
    additional_feedback: additionalFeedback || null,
  });

  if (insertError) {
    if (insertError.code === "23505") {
      return NextResponse.json({ error: "이미 평가하신 팀원입니다." }, { status: 409 });
    }
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  /** 피평가자 전체 점수 합산은 RLS상 타인 행을 볼 수 없으므로 서비스 롤(있으면) 사용 */
  const aggClient = admin ?? supabase;
  const { data: allReviews } = await aggClient
    .from("peer_evaluations")
    .select("score")
    .eq("evaluatee_id", evaluateeId);

  const reviews = (allReviews ?? []) as Array<{ score: number }>;
  const totalScore = reviews.reduce((sum, r) => sum + Number(r.score), 0);
  const newMannerTemp = Math.round((36.5 + totalScore) * 10) / 10;
  const clampedTemp = Math.max(30, Math.min(45, newMannerTemp));

  /** 피평가자 프로필은 RLS로 타인이 수정 불가할 수 있어 서비스 롤 우선 */
  const profileClient = admin ?? (await createClient());
  const pc = profileClient as any;

  const { data: profileData, error: badgeFetchError } = await pc
    .from("profiles")
    .select("badges")
    .eq("id", evaluateeId)
    .maybeSingle();

  if (badgeFetchError && process.env.NODE_ENV === "development") {
    console.warn("[evaluations] badges fetch:", badgeFetchError.message);
  }

  const currentProfile = profileData as { badges?: string[] } | null;
  let badges: string[] = Array.isArray(currentProfile?.badges) ? [...currentProfile.badges] : [];
  if (clampedTemp > 40 && !badges.includes("열정적인 협업자")) {
    badges = [...badges, "열정적인 협업자"];
  }

  const mannerPatch = {
    manner_temp: Number(clampedTemp),
    manner_temp_target: mannerTempTargetForDb(clampedTemp),
  };

  type UpdResult = { error: { message?: string; code?: string } | null; data: unknown };
  const runUpdate = async (patch: Record<string, unknown>): Promise<UpdResult> => {
    const { data, error } = await pc.from("profiles").update(patch).eq("id", evaluateeId).select("id");
    return { data, error };
  };

  /** 일부 DB/스키마 캐시에서 profiles.updated_at 미인식(PGRST204) 또는 badges 타입 이슈 → 단계적 폴백 */
  let profileUpdateError: UpdResult["error"] = null;
  let updatedRows: unknown = null;

  const attempts: Record<string, unknown>[] = [
    { ...mannerPatch, badges, updated_at: new Date().toISOString() },
    { ...mannerPatch, badges },
    mannerPatch,
  ];

  for (const patch of attempts) {
    const { data, error } = await runUpdate(patch);
    updatedRows = data;
    if (!error) {
      const n = Array.isArray(data) ? data.length : data ? 1 : 0;
      if (n > 0) {
        profileUpdateError = null;
        break;
      }
      profileUpdateError = { message: "UPDATE returned 0 rows", code: "0_ROWS" };
      continue;
    }
    profileUpdateError = error;
    const msg = (error.message ?? "").toLowerCase();
    const transientCol =
      msg.includes("updated_at") ||
      msg.includes("pgrst204") ||
      msg.includes("schema cache") ||
      msg.includes("badges");
    if (!transientCol) {
      break;
    }
  }

  if (profileUpdateError) {
    console.error("[evaluations] profiles manner update failed:", profileUpdateError, {
      evaluateeId,
      lastAttemptRows: updatedRows,
    });
    if (admin) {
      await (admin as any)
        .from("peer_evaluations")
        .delete()
        .eq("project_id", projectId)
        .eq("evaluator_id", user.id)
        .eq("evaluatee_id", evaluateeId);
    }
    return NextResponse.json(
      {
        error: admin
          ? "매너 온도를 프로필에 반영하지 못했습니다."
          : "매너 온도 반영에 실패했습니다. 서버에 SUPABASE_SERVICE_ROLE_KEY를 설정해 주세요.",
        details: profileUpdateError.message ?? undefined,
        code: profileUpdateError.code ?? undefined,
      },
      { status: admin ? 500 : 503 }
    );
  }

  return NextResponse.json({ ok: true, manner_temp: clampedTemp });
}
