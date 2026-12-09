import type { Metadata } from "next";
import Link from "next/link";
import { SIDE_SHOP_TEMPLATES } from "@/lib/side-shop/constants";

export const metadata: Metadata = {
  title: "컨셉 템플릿",
  description: "Side Shop 회사 홈페이지 컨셉 템플릿을 미리 확인해 보세요.",
};

/** 컨셉 템플릿 갤러리 — 로그인 없이 샘플 미리보기 */
export default function ShopTemplatesGalleryPage() {
  return (
    <div className="px-4 py-10 md:px-6 lg:px-8">
      <div className="mx-auto max-w-[960px]">
        <p className="text-xs font-bold tracking-wide text-[#356AE6]">CONCEPT</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#F3F5F8]">
          회사 홈 템플릿 미리보기
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
          신청 전에 레이아웃·톤을 확인해 보세요. 아래는 샘플 콘텐츠이며, 실제 사이트는
          접수하신 회사 정보로 생성됩니다.
        </p>

        <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {SIDE_SHOP_TEMPLATES.map((t) => (
            <li
              key={t.id}
              className="flex flex-col rounded-xl border border-[#2E425C] bg-[#1A2B42] p-5"
            >
              <p className="text-[10px] font-bold uppercase tracking-wide text-[#8EB4FF]">
                {t.tone}
              </p>
              <h2 className="mt-2 text-sm font-bold text-[#F3F5F8]">{t.name}</h2>
              <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-400">
                {t.summary}
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <Link
                  href={`/shop/templates/${t.id}`}
                  className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#356AE6] px-4 text-sm font-semibold text-white hover:bg-[#2B5AD4]"
                >
                  컨셉 미리보기
                </Link>
                <Link
                  href={`/shop/apply?template=${t.id}`}
                  className="inline-flex min-h-9 items-center justify-center rounded-xl border border-[#2E425C] bg-[#0F1A2A] px-4 text-xs font-semibold text-slate-300 hover:bg-[#223550]"
                >
                  이 톤으로 신청
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
