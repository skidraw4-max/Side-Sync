import Link from "next/link";

/**
 * Hero — 5초 이해용 정체성 배너.
 * 높이·카피를 압축해 바로 아래 프로젝트 카드(10초 발견)가 첫 뷰포트에 들어오게 한다.
 */
export default function LandingHero() {
  return (
    <section
      className="bg-[#0F1A2A] px-4 pt-3 md:px-6 md:pt-4 lg:px-8"
      aria-labelledby="landing-hero-heading"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="rounded-2xl border border-[#2E425C] bg-[#14263D] px-5 py-6 shadow-[0_12px_40px_rgba(0,0,0,0.25)] sm:px-7 sm:py-7 md:px-9 md:py-8">
          <span className="inline-flex items-center rounded-full bg-[#356AE6]/20 px-3 py-1 text-[10px] font-bold tracking-wide text-[#8EB4FF]">
            사이드 프로젝트 · 팀 빌딩
          </span>
          <h1
            id="landing-hero-heading"
            className="mt-3 max-w-2xl text-[1.5rem] font-bold leading-[1.28] tracking-tight text-white sm:text-[1.75rem] md:text-[2rem]"
          >
            본업은 그대로, 새로운 가능성은 함께.
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
            경험 있는 사람들이 모여 프로젝트를 만들고, 함께할 사람을 찾아 결과까지 이어 가세요.
          </p>
          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <Link
              href="/explore"
              className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#356AE6] px-5 text-sm font-semibold text-white hover:bg-[#2B5AD4]"
            >
              프로젝트 탐색 →
            </Link>
            <Link
              href="/projects/create"
              className="inline-flex min-h-10 items-center justify-center rounded-xl border border-white/35 bg-transparent px-5 text-sm font-semibold text-white hover:bg-white/10"
            >
              프로젝트 등록
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
