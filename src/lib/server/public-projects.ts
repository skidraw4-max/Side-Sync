import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import type { RecruitmentStatusRow } from "@/types/database";
import {
  inferProjectRecruitmentState,
  type ProjectRecruitmentState,
} from "@/lib/project-recruitment-state";
import { extractRecruitmentRoles } from "@/lib/project-card-meta";
import {
  normalizeProjectTitle,
  normalizeTechStackForCard,
} from "@/lib/project-row-normalize";

/** 공개 프로젝트 목록(홈·sitemap)용 최소 필드 */
export interface PublicProjectSummary {
  id: string;
  title: string;
  techStack: string[];
  recruitmentState: ProjectRecruitmentState;
  recruitmentRoles: string[];
  durationMonths: number | null;
  updatedAt: string | null;
}

interface PublicProjectRow {
  id: string;
  title: string | null;
  tech_stack: unknown;
  status: string | null;
  recruitment_status: RecruitmentStatusRow[] | null;
  created_at: string | null;
  updated_at: string | null;
}

/** 쿠키를 읽지 않는 익명 클라이언트 — 정적/ISR 캐시 가능 (projects는 공개 SELECT 정책) */
function createAnonClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url === "https://placeholder.supabase.co") return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function loadPublicProjects(limit: number): Promise<PublicProjectSummary[]> {
  const supabase = createAnonClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("projects")
    .select("id, title, tech_stack, status, recruitment_status, created_at, updated_at")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data) {
    // 던져서 unstable_cache 가 빈 결과를 캐시하지 않게 함
    throw new Error(`[public-projects] select 실패: ${error?.message ?? "no data"}`);
  }

  return (data as unknown as PublicProjectRow[]).map((row) => ({
    id: String(row.id),
    title: normalizeProjectTitle(row.title),
    techStack: normalizeTechStackForCard(row.tech_stack),
    recruitmentState: inferProjectRecruitmentState(row.status, row.recruitment_status),
    recruitmentRoles: extractRecruitmentRoles(row.recruitment_status),
    durationMonths: null, // projects 테이블에 duration_months 컬럼 없음
    updatedAt: row.updated_at ?? row.created_at ?? null,
  }));
}

/** 60초 캐시. 새 프로젝트 등록 후 최대 1분 내 홈에 반영됩니다. */
const getPublicProjectsCached = unstable_cache(
  async (limit: number) => loadPublicProjects(limit),
  ["public-projects"],
  { revalidate: 60, tags: ["projects"] }
);

export async function getPublicProjects(limit: number): Promise<PublicProjectSummary[]> {
  try {
    return await getPublicProjectsCached(limit);
  } catch (e) {
    console.warn(e);
    return [];
  }
}

/** 홈 노출용: 모집 중/급구를 앞에 두고 최신순 */
export function pickFeaturedProjects(
  projects: PublicProjectSummary[],
  count: number
): PublicProjectSummary[] {
  const open = projects.filter(
    (p) => p.recruitmentState === "recruiting" || p.recruitmentState === "urgent"
  );
  const rest = projects.filter((p) => !open.includes(p));
  return [...open, ...rest].slice(0, count);
}
