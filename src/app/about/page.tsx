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
  alternates: { canonical: "/about" },
  description:
    "Side-Sync는 아일 스튜디오(Aisle Studio)가 운영하는 사이드 프로젝트 수주·팀 빌딩·협업 플랫폼입니다. 서비스와 운영사 정보를 안내합니다.",
  openGraph: {
    title: "소개 | Side-Sync",
    description:
      "본업을 유지하면서 사이드 프로젝트를 찾고, 함께할 사람을 연결하는 Side-Sync와 운영사 정보를 확인하세요.",
    url: "https://sidesync.io/about",
    siteName: "Side-Sync",
    locale: "ko_KR",
    images: [{ url: "/images/og-image.png" }],
  },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#1A2B42]">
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
