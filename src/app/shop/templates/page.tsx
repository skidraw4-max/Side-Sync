import type { Metadata } from "next";
import { ShopTemplatesClient } from "@/components/shop/ShopTemplatesClient";

export const metadata: Metadata = {
  title: "템플릿 조합",
  alternates: { canonical: "/templates" },
  description: "색상·폰트·UI를 골라 회사 홈 컨셉을 미리 확인하세요.",
};

/** 축 조합 템플릿 갤러리 */
export default function ShopTemplatesGalleryPage() {
  return (
    <div className="px-4 py-10 md:px-6 lg:px-8">
      <div className="mx-auto max-w-[960px]">
        <p className="text-xs font-bold tracking-wide text-[#356AE6]">CONCEPT</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#F3F5F8]">
          색 · 폰트 · UI 조합 미리보기
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
          각 축의 「예시 보기」로 개별 컨셉을 확인하고, 세 가지를 모두 고르면 조합된 회사
          홈이 아래에 표시됩니다.
        </p>
        <div className="mt-8">
          <ShopTemplatesClient />
        </div>
      </div>
    </div>
  );
}
