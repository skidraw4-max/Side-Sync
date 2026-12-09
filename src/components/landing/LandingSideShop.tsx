import Link from "next/link";

/** Side Shop — 메인 하단 소개 + shop 진입 */
export default function LandingSideShop() {
  return (
    <section
      className="border-t border-[#2E425C]/80 bg-[#1A2B42] px-4 py-6 md:px-6 lg:px-8"
      aria-labelledby="side-shop-heading"
    >
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="side-shop-heading" className="font-semibold text-[#F3F5F8]">
            Side Shop
          </h2>
          <span className="rounded-lg bg-[#223550] px-2 py-0.5 text-[10px] font-bold text-slate-400">
            카페24 · 홈·소개
          </span>
          <span className="text-slate-500">shop.sidesync.io</span>
        </div>
        <Link
          href="/shop"
          className="font-semibold text-[#356AE6] hover:text-[#2B5AD4]"
        >
          소개 보기 →
        </Link>
      </div>
    </section>
  );
}
