import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import SignupForm from "@/components/SignupForm";
import SocialLoginButtons from "@/components/SocialLoginButtons";

export const metadata: Metadata = {
  title: "회원가입",
  alternates: { canonical: "/signup" },
  description:
    "Side-Sync에 가입하고 사이드 프로젝트 팀 빌딩, 전용 워크스페이스, 링크드인 연동 활동 확인서 기능을 시작하세요.",
  robots: { index: true, follow: true },
};

type SignupPageProps = {
  searchParams: Promise<{ next?: string; redirectTo?: string }>;
};

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const { next, redirectTo } = await searchParams;
  const afterSignup = next || redirectTo;

  return (
    <div className="min-h-screen bg-[#223550]">
      <Header />
      <main className="page-content-scale flex flex-col items-center px-6 pt-[calc(6rem/var(--page-content-scale))] pb-16">
        <div className="w-full max-w-md rounded-2xl bg-[#1A2B42] p-8 shadow-lg">
          <h1 className="text-2xl font-bold text-[#F3F5F8]">회원 가입</h1>
          <p className="mt-2 text-sm text-gray-500">
            Side-Sync에 가입하고 사이드 프로젝트 팀 빌딩과 협업을 시작해 보세요.
          </p>

          <SignupForm />

          <div className="mt-8 flex items-center gap-4">
            <div className="h-px flex-1 bg-[#2E425C]" />
            <span className="text-xs font-medium tracking-wide text-gray-500">
              또는 다음으로 가입
            </span>
            <div className="h-px flex-1 bg-[#2E425C]" />
          </div>

          <SocialLoginButtons redirectTo={afterSignup} />

          <p className="mt-8 text-center text-sm text-slate-400">
            이미 계정이 있으신가요?{" "}
            <Link href="/login" className="font-medium text-[#356AE6] hover:underline">
              로그인
            </Link>
          </p>
        </div>
      </main>
      <footer className="py-8 text-center">
        <p className="text-sm text-gray-400">
          © 2026 Side-Sync Platform. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
