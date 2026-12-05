/** Side Shop — 하단 소개 링크 수준으로 축소 */
export default function LandingSideShop() {
  return (
    <section
      className="border-t border-[#2E425C]/80 bg-[#1A2B42] px-4 py-6 md:px-6 lg:px-8"
      aria-labelledby="side-shop-heading"
    >
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="side-shop-heading" className="font-semibold text-[#F3F5F8]">
            Side Shop
          </h2>
          <span className="rounded-lg bg-[#223550] px-2 py-0.5 text-[10px] font-bold text-slate-500">
            준비 중
          </span>
          <span className="text-slate-500">웹·쇼핑몰 제작 별도 서비스 · shop.sidesync.io</span>
        </div>
      </div>
    </section>
  );
}
