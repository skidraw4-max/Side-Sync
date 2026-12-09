import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "카페24 개설 가이드",
  description: "Side Shop 제작 신청 전, 카페24 쇼핑몰에서 준비할 항목 체크리스트입니다.",
};

const CHECKLIST = [
  {
    title: "쇼핑몰 생성",
    items: ["카페24 회원가입", "쇼핑몰 생성 완료", "관리자 접속 가능"],
  },
  {
    title: "사업자·법적 표기",
    items: [
      "상호·대표자 등록",
      "사업자등록번호",
      "통신판매업 신고번호 (없으면 신청 중으로 표기 가능)",
      "사업장 주소·고객센터 연락처",
    ],
  },
  {
    title: "운영 기본 설정",
    items: ["결제 수단 연결", "배송·반품 기본 정책", "카테고리 구성"],
  },
  {
    title: "상품·URL",
    items: [
      "대표 상품(또는 서비스) 1개 이상 등록",
      "쇼핑몰 URL 확보 (*.cafe24.com 또는 연결 도메인)",
      "모바일에서 상점 페이지 접속 확인",
    ],
  },
] as const;

/** 1단계 — 카페24 선행 개설 가이드 */
export default function ShopCafe24GuidePage() {
  return (
    <div className="px-4 py-10 md:px-6 lg:px-8">
      <div className="mx-auto max-w-[800px]">
        <p className="text-xs font-bold tracking-wide text-[#356AE6]">STEP 1</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#F3F5F8]">
          카페24 쇼핑몰 먼저 준비하기
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          Side Shop은 카페24 개설 대행이 아닙니다. 아래를 마친 뒤 홈·소개 제작을 신청해
          주세요.
        </p>

        <ol className="mt-8 space-y-4">
          {CHECKLIST.map((block, i) => (
            <li
              key={block.title}
              className="rounded-xl border border-[#2E425C] bg-[#1A2B42] p-5"
            >
              <h2 className="text-sm font-bold text-[#F3F5F8]">
                <span className="text-[#356AE6]">{String(i + 1).padStart(2, "0")}</span>
                {" · "}
                {block.title}
              </h2>
              <ul className="mt-3 space-y-1.5 text-sm text-slate-400">
                {block.items.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
          <a
            href="https://www.cafe24.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#2E425C] bg-[#1A2B42] px-5 text-sm font-semibold text-[#F3F5F8] hover:bg-[#223550]"
          >
            카페24 열기
          </a>
          <Link
            href="/shop/apply"
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#356AE6] px-5 text-sm font-semibold text-white hover:bg-[#2B5AD4]"
          >
            준비 완료 · 제작 신청 →
          </Link>
        </div>
      </div>
    </div>
  );
}
