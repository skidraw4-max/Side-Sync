/** SIDE SHOP — 별도 서비스 영역, 오픈 전 준비 중 표시 (향후 shop.sidesync.io) */
export default function LandingSideShop() {
  return (
    <section
      className="border-b border-slate-200/80 bg-[#0f2744] px-4 py-16 text-white md:px-8 md:py-20 lg:px-12"
      aria-labelledby="side-shop-heading"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-300">Side Shop</p>
            <span className="rounded-xl bg-white/10 px-2.5 py-1 text-[11px] font-bold tracking-wide text-white/90 ring-1 ring-white/20">
              준비 중
            </span>
          </div>
          <h2
            id="side-shop-heading"
            className="mt-3 text-3xl font-bold tracking-tight md:text-4xl"
          >
            아이디어를 실제 서비스로
            <br />
            만들어 보세요.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/75">
            웹사이트와 온라인 쇼핑몰 제작이 필요하다면 Side Shop에서 시작할 수 있습니다. SideSync
            팀 빌딩과는 별도 서비스로 운영됩니다.
          </p>
          <p className="mt-3 text-xs text-white/50">연결 예정: shop.sidesync.io</p>
        </div>
        <span
          className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/25 bg-white/10 px-7 text-sm font-semibold text-white/70"
          title="곧 오픈 예정입니다"
        >
          제작 서비스 알아보기
        </span>
      </div>
    </section>
  );
}
