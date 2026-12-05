import Link from "next/link";
import { COMPANY } from "@/lib/constants/company";

/** About — 운영사(아일 스튜디오) 소개 */
export default function AboutOperator() {
  return (
    <section
      className="border-b border-[#2E425C] bg-[#F9FAFB] px-6 py-16 md:px-10 md:py-20 lg:px-16 lg:py-24 xl:px-24"
      aria-labelledby="about-operator-heading"
    >
      <div className="mx-auto max-w-3xl lg:max-w-4xl">
        <p className="text-center text-xs font-bold uppercase tracking-[0.22em] text-[#356AE6] md:text-left">
          OPERATOR
        </p>
        <h2
          id="about-operator-heading"
          className="mt-3 text-center text-3xl font-bold leading-tight tracking-tight text-[#F3F5F8] md:text-left md:text-4xl"
        >
          운영사 소개
        </h2>
        <p className="mt-6 text-center text-[0.9375rem] leading-relaxed text-slate-400 md:text-left md:text-base">
          {COMPANY.operatorIntro}
        </p>

        <dl className="mt-10 grid gap-4 rounded-xl border border-[#2E425C]/90 bg-[#1A2B42] p-6 text-sm shadow-[0_4px_16px_rgba(0,0,0,0.06)] sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">상호</dt>
            <dd className="mt-1 font-medium text-[#F3F5F8]">
              {COMPANY.tradeName} ({COMPANY.tradeNameEn})
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">대표</dt>
            <dd className="mt-1 font-medium text-[#F3F5F8]">{COMPANY.ceo}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              사업자등록번호
            </dt>
            <dd className="mt-1 font-medium text-[#F3F5F8]">
              {COMPANY.businessRegistrationNumber}{" "}
              <a
                href={COMPANY.businessInfoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-normal text-[#356AE6] underline-offset-2 hover:underline"
              >
                사업자정보확인
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              통신판매업 신고
            </dt>
            <dd className="mt-1 font-medium text-[#F3F5F8]">
              {COMPANY.mailOrderRegistrationNumber}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">주소</dt>
            <dd className="mt-1 font-medium text-[#F3F5F8]">{COMPANY.address}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">이메일</dt>
            <dd className="mt-1">
              <a
                href={COMPANY.emailMailto}
                className="font-medium text-[#356AE6] underline-offset-2 hover:underline"
              >
                {COMPANY.email}
              </a>
            </dd>
          </div>
        </dl>

        <p className="mt-6 text-center text-sm text-slate-500 md:text-left">
          서비스 이용 정책은{" "}
          <Link href="/terms" className="text-[#356AE6] hover:underline">
            이용약관
          </Link>
          ·
          <Link href="/privacy" className="text-[#356AE6] hover:underline">
            개인정보처리방침
          </Link>
          을, 상세 고지는 각 페이지 하단 푸터를 참고해 주세요.
        </p>
      </div>
    </section>
  );
}
