import Link from "next/link";

/** FINAL CTA */
export default function LandingFinalCta() {
  return (
    <section
      className="bg-[#F8FAFC] px-4 py-16 md:px-8 md:py-20 lg:px-12"
      aria-labelledby="final-cta-heading"
    >
      <div className="mx-auto max-w-3xl rounded-xl border border-slate-200/90 bg-white px-6 py-12 text-center shadow-[0_4px_24px_rgba(15,23,42,0.06)] md:px-12">
        <h2
          id="final-cta-heading"
          className="text-3xl font-bold tracking-tight text-[#0f2744] md:text-4xl"
        >
          지금, 당신의 다음 프로젝트를
          <br />
          시작하세요.
        </h2>
        <p className="mt-4 text-base text-slate-600">
          좋은 아이디어는 함께할 때 더 큰 결과물이 됩니다.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/explore"
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#2563EB] px-7 text-base font-semibold text-white hover:bg-[#1d4ed8] sm:w-auto"
          >
            프로젝트 탐색하기
          </Link>
          <Link
            href="/projects/create"
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-7 text-base font-semibold text-[#0f2744] hover:bg-slate-50 sm:w-auto"
          >
            프로젝트 시작하기
          </Link>
        </div>
      </div>
    </section>
  );
}
