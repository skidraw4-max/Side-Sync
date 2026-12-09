import Link from "next/link";
import { SIDE_SHOP_TEMPLATES } from "@/lib/side-shop/constants";

const STEPS = [
  {
    n: "01",
    title: "카페24 준비",
    body: "몰 개설과 디자인 편집 전용 계정을 만듭니다.",
  },
  {
    n: "02",
    title: "제작 신청",
    body: "회사 정보·로고·템플릿·디자인 계정 ID/PW를 접수합니다.",
  },
  {
    n: "03",
    title: "검토·승인",
    body: "운영팀이 콘텐츠를 확인한 뒤 승인합니다.",
  },
  {
    n: "04",
    title: "회사 홈 제작",
    body: "선택한 템플릿으로 회사 홈 미리보기를 생성합니다.",
  },
] as const;

/** Side Shop 소개 — 회사 홈 + 수동 Cafe24 */
export default function ShopHomePage() {
  return (
    <div className="bg-[#0F1A2A]">
      <section className="px-4 pt-8 md:px-6 md:pt-10 lg:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="rounded-2xl border border-[#2E425C] bg-[#14263D] px-5 py-8 sm:px-8 sm:py-10">
            <span className="inline-flex rounded-full bg-[#356AE6]/20 px-3 py-1 text-[10px] font-bold tracking-wide text-[#8EB4FF]">
              COMPANY HOME · CAFE24 MANUAL
            </span>
            <h1 className="mt-4 max-w-2xl text-[1.625rem] font-bold leading-snug tracking-tight text-white sm:text-3xl">
              회사 홈은 Side Shop에서, 카페24 디자인은 전달 계정으로.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
              신청을 접수하면 회사 홈페이지 템플릿 미리보기를 만듭니다. 카페24 몰 디자인
              수정이 필요하면, 디자인 편집 계정 ID·비밀번호를 신청서에 남겨 주세요. (API
              자동 연동 없음)
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link
                href="/shop/templates"
                className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#356AE6] px-5 text-sm font-semibold text-white hover:bg-[#2B5AD4]"
              >
                템플릿 미리보기 →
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

      <section className="px-4 pb-12 md:px-6 lg:px-8" aria-labelledby="shop-templates-heading">
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="shop-templates-heading" className="text-xl font-bold text-[#F3F5F8]">
                회사 홈페이지 템플릿
              </h2>
              <p className="mt-1.5 text-sm text-slate-400">
                신청 전에 컨셉을 미리 보고, 승인 후 같은 레이아웃으로 생성됩니다.
              </p>
            </div>
            <Link
              href="/shop/templates"
              className="text-sm font-semibold text-[#356AE6] hover:text-[#2B5AD4]"
            >
              전체 보기 →
            </Link>
          </div>
          <ul className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
            {SIDE_SHOP_TEMPLATES.map((t) => (
              <li
                key={t.id}
                className="flex flex-col rounded-xl border border-[#2E425C] bg-[#1A2B42] p-5"
              >
                <p className="text-sm font-bold text-[#F3F5F8]">{t.name}</p>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-400">
                  {t.summary}
                </p>
                <Link
                  href={`/shop/templates/${t.id}`}
                  className="mt-4 inline-flex min-h-9 items-center justify-center rounded-xl border border-[#2E425C] bg-[#0F1A2A] px-3 text-xs font-semibold text-[#F3F5F8] hover:bg-[#223550]"
                >
                  컨셉 미리보기
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
