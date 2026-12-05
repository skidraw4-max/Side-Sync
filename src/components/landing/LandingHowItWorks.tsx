const STEPS = [
  {
    number: "01",
    title: "프로젝트 발견",
    body: "관심 있는 프로젝트를 탐색하고, 새로운 아이디어를 발견합니다.",
  },
  {
    number: "02",
    title: "함께할 사람 찾기",
    body: "필요한 역할과 기술을 확인한 뒤 지원하고, 팀을 구성합니다.",
  },
  {
    number: "03",
    title: "함께 만들고 완성하기",
    body: "역할을 나누고 워크스페이스에서 협업하며 결과물을 완성합니다.",
  },
] as const;

/** HOW IT WORKS — 실제 지원·수락·워크스페이스 흐름과 일치 */
export default function LandingHowItWorks() {
  return (
    <section
      className="border-b border-slate-200/80 bg-[#F8FAFC] px-4 py-16 md:px-8 md:py-20 lg:px-12"
      aria-labelledby="how-it-works-heading"
    >
      <div className="mx-auto max-w-6xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2563EB]">How it works</p>
        <h2
          id="how-it-works-heading"
          className="mt-3 text-3xl font-bold tracking-tight text-[#0f2744] md:text-4xl"
        >
          아이디어에서 결과물까지
        </h2>
        <ol className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
          {STEPS.map((step) => (
            <li
              key={step.number}
              className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
            >
              <span className="text-sm font-bold tracking-widest text-[#2563EB]">{step.number}</span>
              <h3 className="mt-3 text-xl font-bold text-[#0f2744]">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
