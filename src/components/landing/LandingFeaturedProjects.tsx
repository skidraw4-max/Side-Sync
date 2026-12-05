"use client";

import Link from "next/link";
import { useMemo } from "react";
import LandingProjectCard from "@/components/landing/LandingProjectCard";
import { useProjects, type ProjectWithId } from "@/hooks/useProjects";
import { DEMO_PROJECTS } from "@/lib/demo-projects";

const DEMO_IDS = new Set(DEMO_PROJECTS.map((p) => p.id));

function isSampleProject(project: ProjectWithId): boolean {
  return !!project.id && (DEMO_IDS.has(project.id) || project.id.startsWith("fallback-"));
}

/** 10초 발견 — Hero 직후, 실데이터 프로젝트 카드 */
export default function LandingFeaturedProjects() {
  const { data, isLoading, isError } = useProjects("");
  const projects = useMemo(() => {
    return (data ?? []).filter((p) => !isSampleProject(p)).slice(0, 4);
  }, [data]);

  return (
    <section
      className="bg-[#0F1A2A] px-4 py-6 md:px-6 md:py-7 lg:px-8"
      aria-labelledby="featured-projects-heading"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2
              id="featured-projects-heading"
              className="text-xl font-bold tracking-tight text-[#F3F5F8] md:text-[1.375rem]"
            >
              지금 모집 중인 프로젝트
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              관심 있는 역할에 바로 지원해 보세요.
            </p>
          </div>
          <Link
            href="/explore"
            className="shrink-0 text-sm font-semibold text-[#356AE6] hover:text-[#2B5AD4]"
          >
            전체 보기 →
          </Link>
        </div>

        {isLoading && (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[1, 2].map((i) => (
              <div key={i} className="h-32 animate-pulse rounded-xl bg-[#1A2B42]" />
            ))}
          </div>
        )}

        {isError && (
          <p className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            프로젝트를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
          </p>
        )}

        {!isLoading && !isError && projects.length === 0 && (
          <div className="mt-4 rounded-xl border border-dashed border-[#2E425C] bg-[#1A2B42] px-5 py-8 text-center">
            <p className="text-sm font-semibold text-[#F3F5F8]">아직 모집 중인 프로젝트가 없어요</p>
            <p className="mt-1.5 text-sm text-slate-500">
              첫 번째 프로젝트를 올리고, 함께할 사람을 모아 보세요.
            </p>
            <Link
              href="/projects/create"
              className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-[#356AE6] px-5 text-sm font-semibold text-white hover:bg-[#2B5AD4]"
            >
              프로젝트 등록
            </Link>
          </div>
        )}

        {!isLoading && !isError && projects.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {projects.map((project) => (
              <LandingProjectCard
                key={project.id}
                id={project.id}
                title={project.title}
                techStack={project.techStack}
                recruitmentState={project.recruitmentState}
                recruitmentRoles={project.recruitmentRoles}
                durationMonths={project.durationMonths}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
