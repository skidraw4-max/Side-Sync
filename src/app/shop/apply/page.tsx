import type { Metadata } from "next";
import Link from "next/link";
import { ShopApplyForm } from "@/components/shop/ShopApplyForm";

export const metadata: Metadata = {
  title: "제작 신청",
  description: "카페24 개설 후 Side Shop 홈·소개 페이지 제작을 신청합니다.",
};

/** 2단계 — 제작 신청 폼·DB 저장 */
export default function ShopApplyPage() {
  return (
    <div className="px-4 py-10 md:px-6 lg:px-8">
      <div className="mx-auto max-w-[800px]">
        <p className="text-xs font-bold tracking-wide text-[#356AE6]">STEP 2</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#F3F5F8]">
          제작 신청
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          카페24 쇼핑몰을 준비한 뒤 아래 정보를 입력해 주세요. 접수 후 운영 검토(3단계)로
          넘어갑니다.
        </p>
        <p className="mt-3 text-sm">
          <Link href="/shop/cafe24" className="font-semibold text-[#356AE6] hover:text-[#2B5AD4]">
            아직 카페24 준비가 안 됐다면 → 개설 가이드
          </Link>
        </p>

        <div className="mt-8">
          <ShopApplyForm />
        </div>
      </div>
    </div>
  );
}
