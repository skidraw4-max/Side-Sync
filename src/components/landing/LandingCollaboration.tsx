/** COLLABORATION — 구현된 협업(지원·수락·워크스페이스)만 소개 */
export default function LandingCollaboration() {
  return (
    <section
      className="border-b border-slate-200/80 bg-white px-4 py-16 md:px-8 md:py-20 lg:px-12"
      aria-labelledby="collaboration-heading"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2563EB]">Collaboration</p>
          <h2
            id="collaboration-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-[#0f2744] md:text-4xl"
          >
            혼자 시작하지 않아도
            <br />
            괜찮습니다.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-600">
            기획, 디자인, 개발 등 서로 다른 역량을 가진 사람들이 만나 하나의 결과물을 만들어 갑니다.
            지원과 수락으로 팀이 모이면, 전용 워크스페이스에서 업무·공지·채팅으로 협업을 이어갈 수
            있습니다.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { title: "지원·수락", desc: "역할별 모집과 팀 구성" },
            { title: "워크스페이스", desc: "칸반·공지·채팅" },
            { title: "완주 기록", desc: "활동 확인서로 남기기" },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 text-center sm:text-left"
            >
              <p className="text-sm font-bold text-[#0f2744]">{item.title}</p>
              <p className="mt-1 text-xs text-slate-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
