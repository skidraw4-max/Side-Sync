import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SIDE_SYNC_ORIGIN } from "@/lib/side-shop/constants";
import { ShopMyApplications } from "@/components/shop/ShopMyApplications";
import { ShopCafe24Connect } from "@/components/shop/ShopCafe24Connect";

export const metadata: Metadata = {
  title: "내 신청",
  robots: { index: false, follow: false },
};

/** 신청자 마이페이지 — 신청 상태·미리보기·카페24 연결 */
export default async function ShopMyPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`${SIDE_SYNC_ORIGIN}/login?redirectTo=${encodeURIComponent("/shop/my")}`);
  }

  return (
    <div className="px-4 py-10 md:px-6 lg:px-8">
      <div className="mx-auto max-w-[800px]">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-wide text-[#356AE6]">MY</p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#F3F5F8]">
              내 제작 신청
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              접수·검토·미리보기 상태와 카페24 연동을 확인합니다.
            </p>
          </div>
          <Link
            href="/shop/apply"
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#356AE6] px-5 text-sm font-semibold text-white hover:bg-[#2B5AD4]"
          >
            새 신청
          </Link>
        </div>

        <section className="mt-8">
          <h2 className="mb-3 text-sm font-bold text-[#F3F5F8]">신청 목록</h2>
          <ShopMyApplications />
        </section>

        <section className="mt-10">
          <h2 className="mb-3 text-sm font-bold text-[#F3F5F8]">카페24 API 연결</h2>
          <Suspense fallback={<p className="text-sm text-slate-400">불러오는 중…</p>}>
            <ShopCafe24Connect />
          </Suspense>
        </section>
      </div>
    </div>
  );
}
