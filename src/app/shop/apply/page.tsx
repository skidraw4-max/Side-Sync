import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "제작 신청",
  description: "카페24 개설 후 Side Shop 홈·소개 제작 신청 안내. 신청 폼은 다음 단계에서 오픈합니다.",
};

/** 2단계 신청 폼 자리 — 0단계에서는 안내·체크리스트만 */
export default function ShopApplyPage() {
  return (
    <div className="px-4 py-10 md:px-6 lg:px-8">
      <div className="mx-auto max-w-[720px]">
        <p className="text-xs font-bold tracking-wide text-[#356AE6]">STEP 준비</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#F3F5F8]">
          제작 신청
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          신청 폼은 <strong className="font-semibold text-slate-300">2단계</strong>에서
          열립니다. 지금은 카페24를 먼저 준비한 뒤, 아래 항목을 모아 두세요.
        </p>

        <div className="mt-8 rounded-xl border border-[#2E425C] bg-[#1A2B42] p-5">
          <h2 className="text-sm font-bold text-[#F3F5F8]">신청 전 체크리스트</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-400">
            <li>· 카페24 쇼핑몰 URL</li>
            <li>· 상호·사업자등록번호·통신판매업 신고번호·고객센터 연락처</li>
            <li>· 브랜드명, 한 줄/상세 소개, 로고·히어로 이미지</li>
            <li>· 브랜드 컬러·톤, 희망 템플릿</li>
            <li>· 대표 상품/서비스 소개(권장)</li>
          </ul>
        </div>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Link
            href="/shop"
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#2E425C] bg-[#1A2B42] px-5 text-sm font-semibold text-[#F3F5F8] hover:bg-[#223550]"
          >
            ← Side Shop 소개
          </Link>
          <a
            href="https://www.cafe24.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#356AE6] px-5 text-sm font-semibold text-white hover:bg-[#2B5AD4]"
          >
            카페24에서 쇼핑몰 준비
          </a>
        </div>

        <p className="mt-8 rounded-xl border border-dashed border-[#2E425C] bg-[#0F1A2A] px-4 py-3 text-xs text-slate-500">
          0단계 범위: 소개·신청 안내만 제공. 실제 접수·DB 저장은 2단계, 운영 승인은
          3단계에서 진행합니다.
        </p>
      </div>
    </div>
  );
}
