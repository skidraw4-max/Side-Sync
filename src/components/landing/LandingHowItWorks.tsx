const STEPS = [
  {
    number: "01",
    title: "프로젝트 발견",
    body: "관심 가는 사이드 프로젝트를 둘러보세요.",
  },
  {
    number: "02",
    title: "팀원 모집",
    body: "필요한 역할을 열고, 지원·수락으로 팀을 모아요.",
  },
  {
    number: "03",
    title: "함께 협업",
    body: "워크스페이스에서 나눠 일하고 결과물까지.",
  },
] as const;

/** 서비스 이해 보조 — 번호·짧은 설명만, 장식 최소화 */
export default function LandingHowItWorks() {
  return (
    <section
      className="bg-[#0F1A2A] px-4 pb-10 pt-1 md:px-6 md:pb-12 lg:px-8"
      aria-labelledby="how-it-works-heading"
    >
      <div className="mx-auto max-w-[1200px]">
        <h2
          id="how-it-works-heading"
          className="text-xl font-bold tracking-tight text-[#F3F5F8] md:text-[1.375rem]"
        >
          SideSync는 이렇게 이용해
        </h2>
        <ol className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {STEPS.map((step) => (
            <li
              key={step.number}
              className="rounded-xl border border-[#356AE6]/12 bg-[#1A2B42] px-5 py-5"
            >
              <span className="block text-3xl font-bold tracking-tight text-[#356AE6] md:text-4xl">
                {step.number}
              </span>
              <h3 className="mt-2.5 text-base font-bold text-[#F3F5F8]">{step.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-400">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
