/** 04 COLLABORATION — 구현된 워크스페이스 기능 + UI 목업 */
export default function LandingCollaboration() {
  return (
    <section
      className="border-b border-slate-200/80 bg-white px-4 py-16 md:px-8 md:py-20 lg:px-12"
      aria-labelledby="collaboration-heading"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <h2
            id="collaboration-heading"
            className="text-3xl font-bold tracking-tight text-[#0f2744] md:text-4xl"
          >
            혼자보다 함께할 때
            <br />
            더 큰 가능성
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-600">
            기획, 디자인, 개발 등 서로 다른 역량을 가진 사람들이 만나 하나의 결과물을 만들어 갑니다.
            팀이 모이면 전용 워크스페이스에서 업무·공지·채팅으로 협업을 이어갈 수 있습니다.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-slate-700">
            <li className="flex gap-2">
              <span className="font-semibold text-[#2563EB]">·</span>
              지원·수락으로 역할별 팀 구성
            </li>
            <li className="flex gap-2">
              <span className="font-semibold text-[#2563EB]">·</span>
              칸반·공지·채팅 워크스페이스
            </li>
            <li className="flex gap-2">
              <span className="font-semibold text-[#2563EB]">·</span>
              완주 후 활동 확인서 기록
            </li>
          </ul>
        </div>

        <div
          className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 shadow-[0_8px_28px_rgba(15,23,42,0.06)]"
          aria-hidden
        >
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
            <p className="text-sm font-bold text-[#0f2744]">Workspace</p>
            <div className="flex gap-1.5">
              {["Tasks", "Board", "Notices"].map((tab) => (
                <span
                  key={tab}
                  className="rounded-lg bg-white px-2 py-1 text-[10px] font-medium text-slate-600 ring-1 ring-slate-200"
                >
                  {tab}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              { name: "할 일", cards: ["요구사항 정리", "디자인 시안"] },
              { name: "진행 중", cards: ["API 연동"] },
              { name: "완료", cards: ["킥오프"] },
            ].map((col) => (
              <div key={col.name} className="rounded-xl bg-white p-2 ring-1 ring-slate-100">
                <p className="px-1 text-[11px] font-semibold text-slate-500">{col.name}</p>
                <div className="mt-2 space-y-1.5">
                  {col.cards.map((card) => (
                    <div
                      key={card}
                      className="rounded-lg bg-[#F8FAFC] px-2 py-2 text-[11px] font-medium text-[#0f2744] ring-1 ring-slate-100"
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
