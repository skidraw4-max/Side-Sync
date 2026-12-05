/** Collaboration — 구현된 기능만 + 워크스페이스 UI 목업 */
export default function LandingCollaboration() {
  return (
    <section
      className="border-y border-[#2E425C]/80 bg-[#1A2B42] px-4 py-10 md:px-6 md:py-12 lg:px-8"
      aria-labelledby="collaboration-heading"
    >
      <div className="mx-auto grid max-w-[1200px] items-center gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <h2
            id="collaboration-heading"
            className="text-xl font-bold tracking-tight text-[#F3F5F8] md:text-[1.5rem]"
          >
            팀이 모이면,
            <br />
            바로 협업이 시작됩니다
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            지원과 수락으로 사람이 모이면, 칸반·공지·채팅이 있는 워크스페이스에서 함께 일합니다.
          </p>
          <ul className="mt-5 space-y-2 text-sm text-slate-300">
            <li>
              <span className="font-semibold text-[#356AE6]">지원·수락</span>
              <span className="text-slate-400"> — </span>
              역할별 모집과 팀 구성
            </li>
            <li>
              <span className="font-semibold text-[#356AE6]">워크스페이스</span>
              <span className="text-slate-400"> — </span>
              칸반·공지·채팅
            </li>
            <li>
              <span className="font-semibold text-[#356AE6]">완주 기록</span>
              <span className="text-slate-400"> — </span>
              활동 확인서
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-[#2E425C] bg-[#0F1A2A] p-3.5" aria-hidden>
          <div className="flex items-center justify-between border-b border-[#2E425C]/80 pb-2.5">
            <p className="text-sm font-bold text-[#F3F5F8]">Workspace</p>
            <div className="flex gap-1">
              {["Tasks", "Board", "Notices"].map((tab) => (
                <span
                  key={tab}
                  className="rounded-lg bg-[#1A2B42] px-2 py-1 text-[10px] font-medium text-slate-400 ring-1 ring-[#2E425C]"
                >
                  {tab}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {[
              { name: "할 일", cards: ["요구사항 정리", "시안 공유"] },
              { name: "진행 중", cards: ["API 연동"] },
              { name: "완료", cards: ["킥오프"] },
            ].map((col) => (
              <div key={col.name} className="rounded-xl bg-[#1A2B42] p-2 ring-1 ring-[#2E425C]">
                <p className="text-[11px] font-semibold text-slate-400">{col.name}</p>
                <div className="mt-1.5 space-y-1.5">
                  {col.cards.map((card) => (
                    <div
                      key={card}
                      className="rounded-lg bg-[#0F1A2A] px-2 py-1.5 text-[11px] font-medium text-[#F3F5F8]"
                    >
                      {card}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
