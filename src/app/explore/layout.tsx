import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "프로젝트 탐색",
  description:
    "Side-Sync에서 모집 중인 사이드 프로젝트를 탐색하고, 기술 스택·역할에 맞는 팀을 찾아 지원하세요.",
  alternates: {
    canonical: "https://sidesync.io/explore",
  },
  openGraph: {
    title: "프로젝트 탐색 | Side-Sync",
    description:
      "본업을 유지하면서 사이드 프로젝트를 찾고, 함께할 사람을 모집하는 공고를 한곳에서 둘러보세요.",
    url: "https://sidesync.io/explore",
    images: [{ url: "/images/og-image.png" }],
    siteName: "Side-Sync",
    locale: "ko_KR",
  },
};

export default function ExploreLayout({ children }: { children: React.ReactNode }) {
  return children;
}
