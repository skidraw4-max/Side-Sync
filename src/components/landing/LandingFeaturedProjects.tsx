"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useProjects, type ProjectWithId } from "@/hooks/useProjects";
import { DEMO_PROJECTS } from "@/lib/demo-projects";
import { cn } from "@/lib/cn";

const DEMO_IDS = new Set(DEMO_PROJECTS.map((p) => p.id));

function isSampleProject(project: ProjectWithId): boolean {
  return !!project.id && (DEMO_IDS.has(project.id) || project.id.startsWith("fallback-"));
}

function FeaturedCard({ project }: { project: ProjectWithId }) {
  const sample = isSampleProject(project);
  const roles = project.techStack.slice(0, 4);
  const statusLabel =
    project.recruitmentState === "closed"
      ? "완료"
      : project.recruitmentState === "full"
        ? "모집완료"
        : "모집 중";
  const href = sample || !project.id ? "/explore" : `/projects/${project.id}`;

  return (
    <Link
      href={href}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-[0_4px_16px_rgba(15,23,42,0.06)] transition duration-200",
        "hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_8px_24px_rgba(15,23,42,0.1)]"
      )}
    >
      <div
        className={cn(
          "relative flex h-44 items-center justify-center bg-gradient-to-br sm:h-52",
          project.gradient ?? "from-slate-200 via-blue-100 to-slate-300"
        )}
      >
        <span className="text-4xl font-bold text-white/50" aria-hidden>
          {project.title.slice(0, 1)}
        </span>
        {sample ? (
          <span className="absolute left-3 top-3 rounded-xl bg-[#0f2744]/85 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
            SAMPLE
          </span>
        ) : (
          <span className="absolute left-3 top-3 rounded-xl bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#2563EB] ring-1 ring-blue-100">
            {statusLabel}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold tracking-tight text-[#0f2744] group-hover:text-[#2563EB]">
          {project.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {project.description || "프로젝트 소개가 곧 업데이트됩니다."}
        </p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {roles.length > 0 ? (
            roles.map((role) => (
              <span
                key={role}
                className="rounded-xl bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
              >
                {role}
              </span>
            ))
          ) : (
            <span className="text-xs text-slate-400">역할 미정</span>
          )}
        </div>
        <p className="mt-auto pt-4 text-xs font-medium text-slate-500">
          {sample ? "화면 구성 예시 · 실제 모집 데이터가 아닙니다" : `협업 온도 ${project.mannerTemperature}`}
        </p>
      </div>
    </Link>
  );
}

/** FEATURED PROJECTS — DB 프로젝트 우선, 샘플은 SAMPLE 표기 */
export default function LandingFeaturedProjects() {
  const { data, isLoading, isError } = useProjects("");
  const projects = useMemo(() => (data ?? []).slice(0, 6), [data]);
  const showingOnlySamples =
    projects.length > 0 && projects.every((p) => isSampleProject(p));

  return (
    <section
      className="border-b border-slate-200/80 bg-white px-4 py-16 md:px-8 md:py-20 lg:px-12"
      aria-labelledby="featured-projects-heading"
    >
      <div className="mx-auto max-w-6xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2563EB]">
          Featured Projects
        </p>
        <h2
          id="featured-projects-heading"
          className="mt-3 text-3xl font-bold tracking-tight text-[#0f2744] md:text-4xl"
        >
          함께 만들어 갈 프로젝트
        </h2>
        <p className="mt-3 max-w-2xl text-base text-slate-600">
          다양한 아이디어와 기술이 만나 새로운 결과물을 만들어 갑니다.
        </p>

        {isLoading && (
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        )}

        {isError && (
          <p className="mt-10 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            프로젝트를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
          </p>
        )}

        {!isLoading && !isError && projects.length === 0 && (
          <div className="mt-10 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center">
            <p className="text-base font-semibold text-slate-800">아직 등록된 프로젝트가 없습니다</p>
            <p className="mt-2 text-sm text-slate-500">첫 프로젝트를 등록하고 팀원을 모집해 보세요.</p>
            <Link
              href="/projects/create"
              className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white hover:bg-[#1d4ed8]"
            >
              프로젝트 등록하기
            </Link>
          </div>
        )}

        {!isLoading && !isError && projects.length > 0 && (
          <>
            {showingOnlySamples ? (
              <p className="mt-6 text-xs text-slate-500">
                화면 구성 예시이며 실제 프로젝트 데이터가 아닙니다. (SAMPLE)
              </p>
            ) : null}
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <FeaturedCard key={project.id ?? project.title} project={project} />
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link
                href="/explore"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-6 text-sm font-semibold text-[#0f2744] transition hover:border-[#2563EB] hover:text-[#2563EB]"
              >
                프로젝트 더 보기
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
