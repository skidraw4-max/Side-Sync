"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import ExploreProjectCard from "@/components/explore/ExploreProjectCard";
import ExploreProjectCardSkeleton from "@/components/explore/ExploreProjectCardSkeleton";
import EmptyState from "@/components/EmptyState";
import { useProjects, type ProjectWithId } from "@/hooks/useProjects";
import type { ProjectRecruitmentState } from "@/lib/project-recruitment-state";
import { cn } from "@/lib/cn";

type StatusFilter = "all" | ProjectRecruitmentState;

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "recruiting", label: "모집 중" },
  { value: "urgent", label: "급구" },
  { value: "full", label: "모집완료" },
  { value: "closed", label: "완료" },
];

function collectTechOptions(projects: ProjectWithId[]): string[] {
  const counts = new Map<string, number>();
  for (const p of projects) {
    for (const tech of p.techStack) {
      const key = tech.trim();
      if (!key) continue;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "ko"))
    .map(([tech]) => tech)
    .slice(0, 12);
}

/** /explore — DB 프로젝트 목록 + 검색·모집상태·스택 필터 */
export default function ExploreProjects() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [techFilter, setTechFilter] = useState<string | null>(null);

  const { data: projects, isLoading, isError, error } = useProjects(searchQuery);
  const allProjects = projects ?? [];

  const techOptions = useMemo(() => collectTechOptions(allProjects), [allProjects]);

  const filtered = useMemo(() => {
    return allProjects.filter((p) => {
      if (statusFilter !== "all" && (p.recruitmentState ?? "recruiting") !== statusFilter) {
        return false;
      }
      if (techFilter && !p.techStack.includes(techFilter)) {
        return false;
      }
      return true;
    });
  }, [allProjects, statusFilter, techFilter]);

  const hasActiveSearch = searchQuery.trim().length > 0;
  const hasClientFilter = statusFilter !== "all" || techFilter !== null;

  return (
    <section className="px-4 pb-2 pt-1 md:px-6 lg:px-8" aria-labelledby="explore-heading">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 flex-1">
            <h1 id="explore-heading" className="text-2xl font-bold tracking-tight text-[#F3F5F8] md:text-[1.75rem]">
              프로젝트 탐색
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-400">
              본업을 유지하면서 사이드 프로젝트를 찾고, 함께할 사람을 모집하세요.
            </p>
          </div>
          <Link
            href="/projects/create"
            className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl bg-[#356AE6] px-5 text-sm font-semibold text-white hover:bg-[#2B5AD4]"
          >
            프로젝트 등록
          </Link>
        </div>

        <div className="mb-4 flex flex-col gap-2.5">
          <label className="sr-only" htmlFor="explore-project-search">
            프로젝트 검색
          </label>
          <div className="flex overflow-hidden rounded-xl border border-[#2E425C] bg-[#1A2B42] shadow-sm">
            <div className="flex flex-1 items-center gap-2 px-3 py-2.5">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="shrink-0 text-slate-400"
                aria-hidden
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              <input
                id="explore-project-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="제목, 소개, 기술 스택으로 검색"
                className="min-w-0 flex-1 bg-transparent text-sm text-[#F3F5F8] placeholder:text-slate-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="모집 상태 필터">
            {STATUS_FILTERS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatusFilter(opt.value)}
                className={cn(
                  "rounded-xl px-3 py-1.5 text-xs font-semibold transition",
                  statusFilter === opt.value
                    ? "bg-[#356AE6] text-white"
                    : "bg-[#223550] text-slate-300 hover:bg-slate-200"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {techOptions.length > 0 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="기술 스택 필터">
              <button
                type="button"
                onClick={() => setTechFilter(null)}
                className={cn(
                  "rounded-xl px-3 py-1.5 text-xs font-medium transition",
                  techFilter === null
                    ? "bg-[#14263D] text-white"
                    : "border border-[#2E425C] bg-[#1A2B42] text-slate-400 hover:border-slate-300"
                )}
              >
                전체 스택
              </button>
              {techOptions.map((tech) => (
                <button
                  key={tech}
                  type="button"
                  onClick={() => setTechFilter((prev) => (prev === tech ? null : tech))}
                  className={cn(
                    "rounded-xl px-3 py-1.5 text-xs font-medium transition",
                    techFilter === tech
                      ? "bg-[#14263D] text-white"
                      : "border border-[#2E425C] bg-[#1A2B42] text-slate-400 hover:border-slate-300"
                  )}
                >
                  {tech}
                </button>
              ))}
            </div>
          )}
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <ExploreProjectCardSkeleton key={i} />
            ))}
          </div>
        )}

        {isError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-red-700">
              프로젝트를 불러올 수 없습니다.{" "}
              {error instanceof Error ? error.message : "알 수 없는 오류가 발생했습니다."}
            </p>
          </div>
        )}

        {!isLoading && !isError && filtered.length > 0 && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project) => (
              <ExploreProjectCard
                key={project.id}
                id={project.id}
                title={project.title}
                techStack={project.techStack}
                mannerTemperature={project.mannerTemperature}
                description={project.description}
                recruitmentState={project.recruitmentState}
                recruitmentRoles={project.recruitmentRoles}
                durationMonths={project.durationMonths}
                showWorkspaceLink={project.showWorkspaceLink}
              />
            ))}
          </div>
        )}

        {!isLoading && !isError && filtered.length === 0 && (hasActiveSearch || hasClientFilter) && (
          <div className="rounded-xl border border-[#2E425C] bg-[#223550] px-6 py-12 text-center">
            <p className="text-lg font-medium text-[#F3F5F8]">조건에 맞는 프로젝트가 없습니다</p>
            <p className="mt-2 text-sm text-slate-400">검색어나 필터를 바꿔 다시 확인해 보세요.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
                setTechFilter(null);
              }}
              className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#356AE6] px-6 text-sm font-semibold text-white hover:bg-[#2B5AD4]"
            >
              필터 초기화
            </button>
          </div>
        )}

        {!isLoading && !isError && allProjects.length === 0 && !hasActiveSearch && (
          <EmptyState
            icon={
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                <line x1="12" y1="11" x2="12" y2="17" />
                <line x1="9" y1="14" x2="15" y2="14" />
              </svg>
            }
            title="등록된 프로젝트가 없습니다"
            description="첫 사이드 프로젝트를 등록하고 함께할 사람을 모집해 보세요."
            actions={[{ label: "프로젝트 등록하기", href: "/projects/create", primary: true }]}
          />
        )}
      </div>
    </section>
  );
}
