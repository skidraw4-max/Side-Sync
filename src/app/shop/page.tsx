import type { Metadata } from "next";
import Link from "next/link";
import {
  SHOP_COLOR_PRESETS,
  SHOP_FONT_PRESETS,
  SHOP_UI_PRESETS,
} from "@/lib/side-shop/presets";
import { SIDE_SHOP_ORIGIN, SIDE_SYNC_ORIGIN } from "@/lib/side-shop/constants";

/** 구조화 데이터 — 실제 제공하는 내용만 (가격·평점 등 미확인 정보는 넣지 않음) */
const SHOP_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Side Shop",
  serviceType: "카페24 쇼핑몰 회사 홈·소개 페이지 제작",
  description:
    "카페24 몰의 홈·소개 페이지를 색상·폰트·UI 조합으로 제작합니다. 디자인 편집용 계정을 전달하면 운영팀이 직접 반영합니다.",
  url: SIDE_SHOP_ORIGIN,
  areaServed: "KR",
  inLanguage: "ko-KR",
  provider: { "@type": "Organization", name: "Side-Sync", url: SIDE_SYNC_ORIGIN },
};

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const STEPS = [
  {
    n: "01",
    title: "카페24 준비",
    body: "몰 개설과 디자인 편집 전용 계정을 만듭니다.",
  },
  {
    n: "02",
    title: "제작 신청",
    body: "색·폰트·UI 조합과 회사 정보·디자인 계정을 접수합니다.",
  },
  {
    n: "03",
    title: "검토·승인",
    body: "운영팀이 콘텐츠를 확인한 뒤 승인합니다.",
  },
  {
    n: "04",
    title: "회사 홈 제작",
    body: "선택한 조합으로 회사 홈 미리보기를 생성합니다.",
  },
] as const;

/** Side Shop 소개 — 축 조합 회사 홈 */
export default function ShopHomePage() {
  return (
    <div className="bg-[#0F1A2A]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(SHOP_JSON_LD) }}
      />
      <section className="px-4 pt-8 md:px-6 md:pt-10 lg:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="rounded-2xl border border-[#2E425C] bg-[#14263D] px-5 py-8 sm:px-8 sm:py-10">
            <span className="inline-flex rounded-full bg-[#356AE6]/20 px-3 py-1 text-[10px] font-bold tracking-wide text-[#8EB4FF]">
              COLOR · FONT · UI
            </span>
            <h1 className="mt-4 max-w-2xl text-[1.625rem] font-bold leading-snug tracking-tight text-white sm:text-3xl">
              색·폰트·UI를 고르면, 회사 홈이 조합됩니다.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
              각 축 예시는 팝업으로 보고, 세 가지를 모두 선택하면 조합 미리보기가
              나타납니다. 카페24 디자인은 전달받은 계정으로 운영팀이 직접 수정합니다.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link
                href="/shop/templates"
                className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#356AE6] px-5 text-sm font-semibold text-white hover:bg-[#2B5AD4]"
              >
                조합 미리보기 →
              </Link>
              <Link
                href="/shop/apply"
                className="inline-flex min-h-10 items-center justify-center rounded-xl border border-white/30 px-5 text-sm font-semibold text-white hover:bg-white/10"
              >
                제작 신청
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-10 md:px-6 lg:px-8" aria-labelledby="shop-steps-heading">
        <div className="mx-auto max-w-[1200px]">
          <h2 id="shop-steps-heading" className="text-xl font-bold text-[#F3F5F8]">
            이렇게 진행합니다
          </h2>
          <ol className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <li
                key={s.n}
                className="rounded-xl border border-[#2E425C] bg-[#1A2B42] px-4 py-5"
              >
                <span className="text-2xl font-bold text-[#356AE6]">{s.n}</span>
                <h3 className="mt-2 text-sm font-bold text-[#F3F5F8]">{s.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-4 pb-12 md:px-6 lg:px-8">
        <div className="mx-auto max-w-[1200px]">
          <h2 className="text-xl font-bold text-[#F3F5F8]">선택 축</h2>
          <p className="mt-1.5 text-sm text-slate-400">
            색상 {SHOP_COLOR_PRESETS.length} · 폰트 {SHOP_FONT_PRESETS.length} · UI{" "}
            {SHOP_UI_PRESETS.length} — 조합하면 미리볼 수 있습니다.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
            <AxisCard
              title="색상"
              items={SHOP_COLOR_PRESETS.map((p) => p.name)}
            />
            <AxisCard title="폰트" items={SHOP_FONT_PRESETS.map((p) => p.name)} />
            <AxisCard title="UI" items={SHOP_UI_PRESETS.map((p) => p.name)} />
          </div>
          <Link
            href="/shop/templates"
            className="mt-5 inline-flex min-h-10 items-center justify-center rounded-xl border border-[#2E425C] bg-[#1A2B42] px-5 text-sm font-semibold text-[#F3F5F8] hover:bg-[#223550]"
          >
            축 선택하러 가기
          </Link>
        </div>
      </section>
    </div>
  );
}

function AxisCard({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-xl border border-[#2E425C] bg-[#1A2B42] p-5">
      <p className="text-sm font-bold text-[#F3F5F8]">{title}</p>
      <ul className="mt-2 space-y-1 text-xs text-slate-400">
        {items.map((name) => (
          <li key={name}>· {name}</li>
        ))}
      </ul>
    </div>
  );
}
