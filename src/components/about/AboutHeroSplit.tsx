import Image from "next/image";
import Link from "next/link";

/** About 히어로 — 좌 타이포 + 우 테크 비주얼 이미지 */
export default function AboutHeroSplit() {
  return (
    <section
      className="border-b border-[#2E425C] bg-[#1A2B42] px-6 py-14 md:px-10 md:py-16 lg:px-16 lg:py-20 xl:px-24"
      aria-labelledby="about-hero-heading"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2 lg:gap-14 xl:gap-20">
        <div className="min-w-0 lg:pr-4">
          <h1
            id="about-hero-heading"
            className="text-[2rem] font-bold leading-[1.12] tracking-tight text-[#F3F5F8] sm:text-[2.375rem] md:text-5xl lg:text-[3.25rem] xl:text-6xl"
          >
            본업을 지키며,
            <br className="hidden sm:block" />
            <span className="text-[#356AE6]">사이드 프로젝트</span>를 이어 갑니다
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-gray-500 md:mt-6 md:text-lg md:leading-relaxed">
            Side-Sync는 사이드 프로젝트를 수주하고, 필요한 역할을 모집해 팀을 구성한 뒤
            워크스페이스에서 협업·완주까지 이어 주는 플랫폼입니다.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <Link
              href="/projects/create"
              className="inline-flex min-h-[3rem] items-center justify-center rounded-lg bg-[#356AE6] px-7 py-3 text-center text-base font-semibold text-white shadow-lg transition hover:bg-blue-700 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356AE6]"
            >
              프로젝트 등록
            </Link>
            <Link
              href="/explore"
              className="inline-flex min-h-[3rem] items-center justify-center rounded-lg border border-[#2E425C] bg-[#1A2B42] px-7 py-3 text-center text-base font-semibold text-[#F3F5F8] transition hover:border-gray-300 hover:bg-[#223550]"
            >
              프로젝트 탐색
            </Link>
          </div>
        </div>

        <div className="relative min-h-[240px] w-full sm:min-h-[280px] lg:min-h-[340px] lg:h-full">
          <div className="relative aspect-[4/3] h-full min-h-[240px] w-full overflow-hidden rounded-2xl border border-[#2E425C] bg-slate-950 shadow-xl sm:min-h-[280px] lg:aspect-auto lg:min-h-[320px]">
            <Image
              src="/about/hero-workstation.png"
              alt="데이터 시각화와 협업 워크스테이션을 담은 테크 일러스트"
              fill
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  );
}
