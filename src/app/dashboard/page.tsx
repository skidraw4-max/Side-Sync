"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Link from "next/link";
import MyProjectsSection from "@/components/MyProjectsSection";
import PendingApplicationsSection from "@/components/PendingApplicationsSection";

/**
 * 참여 중인 프로젝트: `MyProjectsSection` → `useMyProjects` →
 * `applications`: `.eq("applicant_id", userId)` + `.eq("status", APPLICATION_STATUS.ACCEPTED)` (소문자, user_id 컬럼 없음)
 */
export default function DashboardPage() {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        router.push("/login");
      }
    });
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Header />
      <main className="page-content-scale px-6 py-12 md:px-12 lg:px-24">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-2xl font-bold text-gray-900">내 프로젝트</h1>
          <p className="mt-2 text-gray-500">
            지원·참여·완료한 사이드 프로젝트와 내가 올린 모집을 한곳에서 확인하세요.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/explore"
              className="rounded-lg bg-[#2563EB] px-6 py-3 font-medium text-white transition-colors hover:bg-[#1d4ed8]"
            >
              프로젝트 탐색
            </Link>
            <Link
              href="/projects/create"
              className="rounded-lg border-2 border-[#2563EB] bg-white px-6 py-3 font-medium text-[#2563EB] transition-colors hover:bg-[#2563EB]/5"
            >
              프로젝트 등록
            </Link>
            <Link
              href="/dashboard/applicants"
              className="rounded-lg border-2 border-emerald-500 bg-white px-6 py-3 font-medium text-emerald-700 transition-colors hover:bg-emerald-50"
            >
              지원자 관리
            </Link>
            <Link
              href="/projects"
              className="rounded-lg border border-gray-200 bg-white px-6 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              내 프로젝트 목록
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-14 max-w-6xl">
          <PendingApplicationsSection />
          <MyProjectsSection />
        </div>
      </main>
      <Footer variant="stitch" />
    </div>
  );
}
