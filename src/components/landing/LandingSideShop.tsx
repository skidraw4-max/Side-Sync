import Link from "next/link";
import { SIDE_SHOP_ORIGIN } from "@/lib/side-shop/constants";
import {
  SHOP_COLOR_PRESETS,
  SHOP_FONT_PRESETS,
  SHOP_UI_PRESETS,
} from "@/lib/side-shop/presets";

interface AxisStat {
  label: string;
  count: number;
}

const AXIS_STATS: readonly AxisStat[] = [
  { label: "색상", count: SHOP_COLOR_PRESETS.length },
  { label: "폰트", count: SHOP_FONT_PRESETS.length },
  { label: "UI", count: SHOP_UI_PRESETS.length },
];

/** Side Shop — 메인 하단 소개 + shop 진입 (실제 구현된 기능만 표기) */
export default function LandingSideShop() {
  return (
    <section
      className="border-t border-[#2E425C]/80 bg-[#0F1A2A] px-4 py-8 md:px-6 lg:px-8"
      aria-labelledby="side-shop-heading"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-5 rounded-xl border border-[#2E425C] bg-[#14263D] p-5 md:flex-row md:items-center md:justify-between md:p-6">
        <div className="min-w-0 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="side-shop-heading" className="text-base font-bold text-[#F3F5F8]">
              Side Shop
            </h2>
            <span className="rounded-xl bg-[#356AE6]/20 px-2 py-0.5 text-[10px] font-bold text-[#8EB4FF]">
              카페24 회사 홈·소개 제작
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            프로젝트를 서비스로 키울 때 필요한 회사 홈·소개 페이지. 색·폰트·UI를 골라 조합을
            미리 보고 신청하면, 운영팀이 전달받은 카페24 디자인 계정에 직접 반영합니다.
          </p>
          <ul className="mt-3 flex flex-wrap gap-2 text-xs text-slate-400">
            {AXIS_STATS.map((s) => (
              <li
                key={s.label}
                className="rounded-xl border border-[#2E425C] bg-[#1A2B42] px-2.5 py-1"
              >
                {s.label} <span className="font-semibold text-[#F3F5F8]">{s.count}</span>종
              </li>
            ))}
          </ul>
        </div>
        <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row md:flex-col lg:flex-row">
          <Link
            href={`${SIDE_SHOP_ORIGIN}/templates`}
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#356AE6] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#2B5AD4]"
          >
            조합 미리보기 →
          </Link>
          <Link
            href={SIDE_SHOP_ORIGIN}
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#2E425C] bg-[#1A2B42] px-5 text-sm font-semibold text-[#F3F5F8] transition-colors hover:bg-[#223550]"
          >
            서비스 소개
          </Link>
        </div>
      </div>
    </section>
  );
}
