import { FolderKanban, Shield, Users } from "lucide-react";

const items = [
  {
    icon: FolderKanban,
    title: "PROJECT DISCOVERY",
    body: "모집 중인 사이드 프로젝트를 탐색하고, 역할·스택에 맞는 공고를 비교해 지원합니다.",
  },
  {
    icon: Users,
    title: "TEAM BUILDING",
    body: "프로젝트 수행에 필요한 역할을 모집하고, 지원·수락으로 팀을 구성합니다.",
  },
  {
    icon: Shield,
    title: "SECURE WORKSPACE",
    body: "전용 워크스페이스에서 칸반·공지·채팅으로 협업을 이어 갑니다.",
  },
] as const;

export default function AboutFeatureStrip() {
  return (
    <section
      className="border-b border-[#2E425C] bg-[#1A2B42] px-6 py-16 md:px-10 md:py-20 lg:px-16 lg:py-24 xl:px-24"
      aria-labelledby="about-features-heading"
    >
      <div className="mx-auto max-w-7xl">
        <h2 id="about-features-heading" className="sr-only">
          핵심 역량
        </h2>
        <div className="grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-10 lg:gap-16">
          {items.map(({ icon: Icon, title, body }) => (
            <div key={title} className="min-w-0">
              <div className="flex h-11 w-11 items-center justify-center rounded-md bg-gray-900 text-white shadow-sm">
                <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
              </div>
              <h3 className="mt-5 text-xs font-bold tracking-[0.2em] text-[#F3F5F8]">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-gray-500 md:text-[0.9375rem]">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
