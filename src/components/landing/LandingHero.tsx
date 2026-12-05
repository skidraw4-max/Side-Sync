import Link from "next/link";

/** 메인 히어로 — 타이포 중심, 브랜드·메시지 우선 */
export default function LandingHero() {
  return (
    <section
      className="relative overflow-hidden border-b border-slate-200/80 bg-[#F8FAFC]"
      aria-labelledby="landing-hero-heading"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(37,99,235,0.12),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(15,39,68,0.06),_transparent_50%)]"
        aria-hidden
      />
      <div className="relative mx-auto flex min-h-[min(72vh,40rem)] max-w-6xl flex-col justify-center px-4 py-16 md:px-8 md:py-24 lg:px-12">
        <p className="text-2xl font-bold tracking-tight text-[#0f2744] md:text-3xl">Side-Sync</p>
        <p className="mt-3 text-xs font-bold uppercase tracking-[0.2em] text-[#2563EB]">
          Build something together
        </p>
        <h1
          id="landing-hero-heading"
          className="mt-4 max-w-3xl text-4xl font-bold leading-[1.15] tracking-tight text-[#0f2744] sm:text-5xl md:text-6xl"
        >
          좋은 아이디어를
          <br />
          함께 현실로.
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 md:text-lg">
          본업을 유지하면서 사이드 프로젝트를 수주하고,
          <br className="hidden sm:block" />
          SideSync에서 함께할 사람을 만나 실제 결과물로 만들어 보세요.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href="/explore"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#2563EB] px-7 text-base font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            프로젝트 둘러보기 →
          </Link>
          <Link
            href="/projects/create"
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-7 text-base font-semibold text-[#0f2744] transition hover:border-slate-400 hover:bg-slate-50"
          >
            프로젝트 등록하기
          </Link>
        </div>
      </div>
    </section>
  );
}
