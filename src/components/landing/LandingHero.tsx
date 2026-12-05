import Link from "next/link";

/** 히어로 우측 — 탐색·협업을 암시하는 제품 UI 목업 (실기능 캡처 대체) */
function HeroProductVisual() {
  return (
    <div
      className="relative mx-auto w-full max-w-md lg:max-w-none"
      aria-hidden
    >
      <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[0_12px_40px_rgba(15,23,42,0.08)]">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <span className="text-xs font-bold text-[#0f2744]">프로젝트 탐색</span>
          <span className="rounded-xl bg-[#2563EB]/10 px-2 py-0.5 text-[10px] font-semibold text-[#2563EB]">
            모집 중
          </span>
        </div>
        <div className="mt-3 space-y-2.5">
          {[
            { title: "웹 서비스 개발", meta: "개발자 모집 · 진행 중" },
            { title: "브랜드 디자인", meta: "디자이너 모집 · 진행 중" },
          ].map((item) => (
            <div
              key={item.title}
              className="flex items-center gap-3 rounded-xl border border-slate-100 bg-[#F8FAFC] px-3 py-2.5"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2563EB]/10 text-xs font-bold text-[#2563EB]">
                {item.title.slice(0, 1)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#0f2744]">{item.title}</p>
                <p className="text-[11px] text-slate-500">{item.meta}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/80 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {["할 일", "진행", "완료"].map((col) => (
              <div key={col} className="rounded-lg bg-white px-2 py-2 ring-1 ring-slate-100">
                <p className="text-[10px] font-medium text-slate-500">{col}</p>
                <div className="mt-1.5 h-6 rounded bg-slate-100" />
                <div className="mt-1 h-6 rounded bg-slate-50" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** 01 HERO — 본업 유지 + 사이드 프로젝트, 대표 비주얼 */
export default function LandingHero() {
  return (
    <section
      className="relative overflow-hidden border-b border-slate-200/80 bg-[#F8FAFC]"
      aria-labelledby="landing-hero-heading"
    >
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:px-8 md:py-20 lg:grid-cols-2 lg:gap-16 lg:px-12 lg:py-24">
        <div>
          <p className="text-lg font-bold tracking-tight text-[#0f2744] md:text-xl">Side-Sync</p>
          <h1
            id="landing-hero-heading"
            className="mt-4 max-w-xl text-3xl font-bold leading-[1.2] tracking-tight text-[#0f2744] sm:text-4xl md:text-5xl"
          >
            본업은 그대로,
            <br />
            새로운 프로젝트는 함께.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-slate-600 md:text-lg">
            사이드 프로젝트를 시작하고, 함께할 동료를 만나 새로운 기회를 만들어 보세요.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/explore"
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#2563EB] px-7 text-base font-semibold text-white transition hover:bg-[#1d4ed8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              프로젝트 탐색
            </Link>
            <Link
              href="/projects/create"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-7 text-base font-semibold text-[#0f2744] transition hover:bg-slate-50"
            >
              프로젝트 등록
            </Link>
          </div>
        </div>
        <HeroProductVisual />
      </div>
    </section>
  );
}
