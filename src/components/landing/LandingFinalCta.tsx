import Link from "next/link";

/** 05 FINAL CTA — 짧은 문장 + 탐색/등록 */
export default function LandingFinalCta() {
  return (
    <section
      className="bg-[#F8FAFC] px-4 py-16 md:px-8 md:py-20 lg:px-12"
      aria-labelledby="final-cta-heading"
    >
      <div className="mx-auto max-w-2xl text-center">
        <h2
          id="final-cta-heading"
          className="text-3xl font-bold tracking-tight text-[#0f2744] md:text-4xl"
        >
          당신의 다음 프로젝트를
          <br />
          시작하세요.
        </h2>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <Link
            href="/explore"
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#2563EB] px-7 text-base font-semibold text-white hover:bg-[#1d4ed8] sm:w-auto"
          >
            프로젝트 탐색
          </Link>
          <Link
            href="/projects/create"
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-7 text-base font-semibold text-[#0f2744] hover:bg-slate-50 sm:w-auto"
          >
            프로젝트 등록
          </Link>
        </div>
      </div>
    </section>
  );
}
