import Link from "next/link";
import { SIDE_SHOP_TEMPLATES } from "@/lib/side-shop/constants";

const STEPS = [
  {
    n: "01",
    title: "카페24 쇼핑몰 개설",
    body: "사업자·결제·대표 상품까지 기본 세팅을 마칩니다.",
  },
  {
    n: "02",
    title: "제작 신청",
    body: "브랜드·로고·소개·템플릿을 입력해 접수합니다.",
  },
  {
    n: "03",
    title: "검토·승인",
    body: "운영팀이 표기·콘텐츠를 확인한 뒤 승인합니다.",
  },
  {
    n: "04",
    title: "템플릿 자동 제작",
    body: "선택한 템플릿으로 홈·소개 미리보기를 생성합니다.",
  },
] as const;

/** Side Shop 소개 — 0단계 공개 랜딩 */
export default function ShopHomePage() {
  return (
    <div className="bg-[#0F1A2A]">
      <section className="px-4 pt-8 md:px-6 md:pt-10 lg:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="rounded-2xl border border-[#2E425C] bg-[#14263D] px-5 py-8 sm:px-8 sm:py-10">
            <span className="inline-flex rounded-full bg-[#356AE6]/20 px-3 py-1 text-[10px] font-bold tracking-wide text-[#8EB4FF]">
              CAFE24 · HOME & INTRO
            </span>
            <h1 className="mt-4 max-w-2xl text-[1.625rem] font-bold leading-snug tracking-tight text-white sm:text-3xl">
              카페24는 먼저, 홈·소개는 Side Shop에서.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
              쇼핑몰을 연 뒤 제작을 신청하면, 승인 후 선택한 템플릿으로 홈·소개 페이지를
              만들어 드립니다. (신청·자동 제작은 단계적으로 오픈합니다.)
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link
                href="/shop/apply"
                className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#356AE6] px-5 text-sm font-semibold text-white hover:bg-[#2B5AD4]"
              >
                제작 신청 안내 →
              </Link>
              <a
                href="https://www.cafe24.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center justify-center rounded-xl border border-white/30 px-5 text-sm font-semibold text-white hover:bg-white/10"
              >
                카페24 알아보기
              </a>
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

      <section className="px-4 pb-12 md:px-6 lg:px-8" aria-labelledby="shop-templates-heading">
        <div className="mx-auto max-w-[1200px]">
          <h2 id="shop-templates-heading" className="text-xl font-bold text-[#F3F5F8]">
            예정 템플릿
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            승인 후 아래 유형 중 하나로 홈·소개가 생성됩니다. (구현은 이후 단계)
          </p>
          <ul className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
            {SIDE_SHOP_TEMPLATES.map((t) => (
              <li
                key={t.id}
                className="rounded-xl border border-[#2E425C] bg-[#1A2B42] p-5"
              >
                <p className="text-sm font-bold text-[#F3F5F8]">{t.name}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{t.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
