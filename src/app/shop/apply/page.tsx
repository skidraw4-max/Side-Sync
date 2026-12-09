import type { Metadata } from "next";
import Link from "next/link";
import { ShopApplyForm } from "@/components/shop/ShopApplyForm";

export const metadata: Metadata = {
  title: "제작 신청",
  description: "카페24 개설 후 Side Shop 홈·소개 페이지 제작을 신청합니다.",
};

interface PageProps {
  searchParams: Promise<{ edit?: string; template?: string }>;
}

/** 제작 신청 폼·DB 저장 (+ 수정 재접수) */
export default async function ShopApplyPage({ searchParams }: PageProps) {
  const { edit, template } = await searchParams;

  return (
    <div className="px-4 py-10 md:px-6 lg:px-8">
      <div className="mx-auto max-w-[800px]">
        <p className="text-xs font-bold tracking-wide text-[#356AE6]">STEP 2</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#F3F5F8]">
          {edit ? "신청 수정·재접수" : "제작 신청"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          카페24 쇼핑몰을 준비한 뒤 아래 정보를 입력해 주세요. 접수 후 운영 검토로
          넘어갑니다.
        </p>
        <p className="mt-3 text-sm">
          <Link
            href="/shop/templates"
            className="font-semibold text-[#356AE6] hover:text-[#2B5AD4]"
          >
            템플릿 미리보기
          </Link>
          {" · "}
          <Link href="/shop/cafe24" className="font-semibold text-[#356AE6] hover:text-[#2B5AD4]">
            카페24 가이드
          </Link>
          {" · "}
          <Link href="/shop/my" className="font-semibold text-[#356AE6] hover:text-[#2B5AD4]">
            내 신청
          </Link>
        </p>

        <div className="mt-8">
          <ShopApplyForm editId={edit ?? null} initialTemplateId={template ?? null} />
        </div>
      </div>
    </div>
  );
}
