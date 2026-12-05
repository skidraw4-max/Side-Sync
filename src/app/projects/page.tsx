import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { cookies } from "next/headers";
import Header from "@/components/Header";
import ProjectList from "@/components/ProjectList";
import Footer from "@/components/Footer";
import CreateProjectFloatingButton from "@/components/CreateProjectFloatingButton";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "내 프로젝트",
  description:
    "내가 올린 사이드 프로젝트 모집과 참여 중인 프로젝트를 확인하고, 새 프로젝트를 등록하거나 지원 현황을 관리하세요.",
  robots: { index: false, follow: true },
};

// Server Component 캐시 방지: cookies() 참조로 동적 렌더링, revalidate = 0
export const revalidate = 0;

export default async function ProjectsPage() {
  // 캐시 무효화: cookies() 읽기로 이 페이지를 항상 동적으로 렌더링
  await cookies();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#1A2B42]">
      <Header />
      <CreateProjectFloatingButton />
      <main className="page-content-scale pt-[calc(100px/var(--page-content-scale))]">
        <div className="px-6 md:px-12 lg:px-24">
          <nav className="mb-8 text-sm text-gray-500">
            <Link href="/" className="hover:text-slate-300">
              홈
            </Link>
            <span className="mx-2">›</span>
            <span className="text-[#F3F5F8]">내 프로젝트</span>
          </nav>
        </div>
        <div className="mt-24">
          <ProjectList userId={user.id} />
        </div>
      </main>
      <Footer variant="compact" />
    </div>
  );
}
