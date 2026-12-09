import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSideShopAdmin } from "@/lib/side-shop/admin";
import { SIDE_SYNC_ORIGIN } from "@/lib/side-shop/constants";
import { ShopAdminPanel } from "@/components/shop/ShopAdminPanel";

export const metadata: Metadata = {
  title: "운영 · 신청 승인",
  robots: { index: false, follow: false },
};

/** 3단계 — Side Shop 운영 승인 */
export default async function ShopAdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    // shop 서브도메인에서도 메인 로그인으로 (세션·/login 라우트)
    redirect(`${SIDE_SYNC_ORIGIN}/login?redirectTo=${encodeURIComponent("/shop/admin")}`);
  }

  if (!isSideShopAdmin(user)) {
    return (
      <div className="px-4 py-16 md:px-6 lg:px-8">
        <div className="mx-auto max-w-[640px] rounded-xl border border-[#2E425C] bg-[#1A2B42] p-8 text-center">
          <h1 className="text-lg font-bold text-[#F3F5F8]">접근 권한이 없습니다</h1>
          <p className="mt-2 text-sm text-slate-400">
            Side Shop 운영자만 신청을 검토·승인할 수 있습니다.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex min-h-10 items-center justify-center rounded-xl bg-[#356AE6] px-5 text-sm font-semibold text-white hover:bg-[#2B5AD4]"
          >
            Side Shop 홈
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-10 md:px-6 lg:px-8">
      <div className="mx-auto max-w-[960px]">
        <p className="text-xs font-bold tracking-wide text-[#356AE6]">STEP 3 · ADMIN</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#F3F5F8]">
          제작 신청 검토
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          승인 시 선택한 템플릿으로 홈·소개 미리보기가 생성됩니다. 확인 후 게시할 수
          있습니다.
        </p>
        <div className="mt-8">
          <ShopAdminPanel />
        </div>
      </div>
    </div>
  );
}
