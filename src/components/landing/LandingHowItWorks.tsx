const STEPS = [
  {
    number: "01",
    title: "프로젝트 발견·등록",
    body: "관심 있는 프로젝트를 찾거나, 나의 사이드 프로젝트를 등록합니다.",
  },
  {
    number: "02",
    title: "함께할 사람 모집",
    body: "필요한 역할을 정하고, 지원·수락으로 팀을 구성합니다.",
  },
  {
    number: "03",
    title: "협업하고 완성",
    body: "역할을 나누고 워크스페이스에서 협업하며 결과물을 완성합니다.",
  },
] as const;

/** 03 HOW IT WORKS — 번호 + 한 줄 설명 */
export default function LandingHowItWorks() {
  return (
    <section
      className="border-b border-slate-200/80 bg-[#F8FAFC] px-4 py-16 md:px-8 md:py-20 lg:px-12"
      aria-labelledby="how-it-works-heading"
    >
      <div className="mx-auto max-w-6xl">
        <h2
          id="how-it-works-heading"
          className="text-3xl font-bold tracking-tight text-[#0f2744] md:text-4xl"
        >
          프로젝트는 이렇게 시작돼
        </h2>
        <ol className="mt-10 space-y-4 md:mt-12 md:grid md:grid-cols-3 md:gap-6 md:space-y-0">
          {STEPS.map((step) => (
            <li
              key={step.number}
              className="flex gap-4 rounded-xl border border-slate-200/80 bg-white p-5 md:flex-col md:gap-3"
            >
              <span className="shrink-0 text-sm font-bold tracking-widest text-[#2563EB]">
                {step.number}
              </span>
              <div>
                <h3 className="text-lg font-bold text-[#0f2744]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
