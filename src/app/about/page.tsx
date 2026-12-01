import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AboutHeroSplit from "@/components/about/AboutHeroSplit";
import AboutFeatureStrip from "@/components/about/AboutFeatureStrip";
import AboutOriginStory from "@/components/about/AboutOriginStory";
import AboutStatsStrip from "@/components/about/AboutStatsStrip";
import AboutLiveProjects from "@/components/about/AboutLiveProjects";
import AboutOperator from "@/components/about/AboutOperator";

export const metadata: Metadata = {
  title: "소개",
  description:
    "Side-Sync는 아일 스튜디오(Aisle Studio)가 운영하는 사이드 프로젝트·단기 협업 플랫폼입니다. 팀 빌딩·완주 기록과 운영사 정보를 안내합니다.",
  openGraph: {
    title: "소개 | Side-Sync",
    description:
      "아일 스튜디오가 운영하는 Side-Sync. 협업·완주 경험과 운영사(사업자) 정보를 확인하세요.",
    url: "https://sidesync.io/about",
    siteName: "Side-Sync",
    locale: "ko_KR",
  },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main className="page-content-scale pt-[calc(3.5rem/var(--page-content-scale))] md:pt-[calc(6rem/var(--page-content-scale))]">
        <AboutHeroSplit />
        <AboutFeatureStrip />
        <AboutOriginStory />
        <AboutOperator />
        <AboutStatsStrip />
        <AboutLiveProjects />
      </main>
      <Footer />
    </div>
  );
}
