import Link from "next/link";

export default function LandingFinalCta() {
  return (
    <section
      className="bg-[#0F1A2A] px-4 py-10 md:px-6 md:py-12 lg:px-8"
      aria-labelledby="final-cta-heading"
    >
      <div className="mx-auto max-w-[1200px] text-center">
        <h2
          id="final-cta-heading"
          className="text-2xl font-bold tracking-tight text-[#F3F5F8] md:text-[1.75rem]"
        >
          당신의 다음 프로젝트를 시작하세요.
        </h2>
        <div className="mt-6 flex flex-col items-center justify-center gap-2.5 sm:flex-row sm:gap-3">
          <Link
            href="/explore"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#356AE6] px-6 text-sm font-semibold text-white hover:bg-[#2B5AD4] sm:w-auto"
          >
            프로젝트 탐색
          </Link>
          <Link
            href="/projects/create"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-[#2E425C] bg-[#1A2B42] px-6 text-sm font-semibold text-[#F3F5F8] hover:bg-[#223550] sm:w-auto"
          >
            프로젝트 등록
          </Link>
        </div>
      </div>
    </section>
  );
}
