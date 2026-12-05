/** SIDE SHOP — 메인 동선 방해 최소화, 준비 중 한 줄 영역 */
export default function LandingSideShop() {
  return (
    <section
      className="border-b border-slate-200/80 bg-white px-4 py-8 md:px-8 lg:px-12"
      aria-labelledby="side-shop-heading"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="side-shop-heading" className="text-sm font-bold text-[#0f2744]">
              Side Shop
            </h2>
            <span className="rounded-xl bg-slate-200/80 px-2 py-0.5 text-[10px] font-bold text-slate-600">
              준비 중
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
            웹·쇼핑몰 제작이 필요하면 별도 서비스로 연결 예정입니다. · shop.sidesync.io
          </p>
        </div>
      </div>
    </section>
  );
}
