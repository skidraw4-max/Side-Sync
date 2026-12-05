"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useServerHydratedSession } from "@/contexts/AuthSessionContext";
import { useMyProjects } from "@/hooks/useMyProjects";
import ProjectCard from "@/components/ProjectCard";
import EmptyState from "@/components/EmptyState";
import { ProjectCardSkeleton } from "@/components/Skeleton";

export default function MyProjectsSection() {
  const session = useServerHydratedSession();
  const [userId, setUserId] = useState<string | null>(() => session?.user?.id ?? null);
  const { data: projects, isLoading } = useMyProjects(userId ?? "");

  useEffect(() => {
    if (session?.user?.id) {
      setUserId(session.user.id);
      return;
    }
    void createClient()
      .auth.getUser()
      .then(({ data: { user } }) => setUserId(user?.id ?? null));
  }, [session]);

  if (!userId) return null;

  return (
    <section className="px-6 md:px-12 lg:px-24">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-[#F3F5F8]">내 프로젝트</h2>
        <p className="mt-1 text-sm text-gray-500">
          내가 올린 모집과 참여 중인 사이드 프로젝트입니다.
        </p>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-6 xl:gap-7">
          {[1, 2, 3].map((i) => (
            <ProjectCardSkeleton key={i} />
          ))}
        </div>
      )}

      {!isLoading && projects && projects.length === 0 && (
        <EmptyState
          icon={
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          }
          title="아직 등록·참여 중인 프로젝트가 없어요"
          description="프로젝트를 탐색해 지원하거나, 필요한 역할을 모집해 보세요."
          actions={[
            { label: "프로젝트 탐색", href: "/explore", primary: true },
            { label: "프로젝트 등록", href: "/projects/create", primary: false },
          ]}
        />
      )}

      {!isLoading && projects && projects.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.slice(0, 6).map((project) => (
            <ProjectCard
              key={project.id}
              id={project.id}
              title={project.title}
              techStack={project.techStack}
              mannerTemperature={project.mannerTemperature}
              description={project.description}
              gradient={project.gradient}
              recruitmentState={project.recruitmentState}
              recruitmentRoles={project.recruitmentRoles}
              durationMonths={project.durationMonths}
              completedPostAction={project.completedPostAction ?? null}
              showWorkspaceLink
            />
          ))}
        </div>
      )}
      {!isLoading && projects && projects.length > 0 && (
        <Link
          href="/projects"
          className="mt-6 inline-flex items-center gap-1 text-[#356AE6] font-medium hover:underline"
        >
          전체 보기
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </Link>
      )}
    </section>
  );
}
