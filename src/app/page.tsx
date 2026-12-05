import type { Metadata } from "next";
import Header from "@/components/Header";
import LandingHome from "@/components/landing/LandingHome";
import Footer from "@/components/Footer";
import AdBanner from "@/components/AdBanner";
import { ADSENSE_CLIENT_ID, ADSENSE_SLOTS } from "@/lib/ads-config";

export const metadata: Metadata = {
  title: {
    absolute: "Side-Sync | 아이디어를 프로젝트로, 프로젝트를 결과물로",
  },
  description:
    "본업을 유지하면서 사이드 프로젝트를 수주하고, SideSync에서 함께할 사람을 만나 실제 결과물로 만들어 보세요. 탐색·지원·팀 빌딩·워크스페이스까지.",
  alternates: {
    canonical: "https://sidesync.io",
  },
  openGraph: {
    title: "Side-Sync | 좋은 아이디어를 함께 현실로",
    description:
      "사이드 프로젝트 탐색부터 팀 빌딩, 협업 워크스페이스, 완주 기록까지. Side-Sync에서 함께 만드세요.",
    url: "https://sidesync.io",
    siteName: "Side-Sync",
    locale: "ko_KR",
    images: [{ url: "/images/og-image.png" }],
  },
  other: {
    "jury-site-verification": "wERxahGGgIOAAeK_ZcRN0VA-pii6yUKhFD3IwekhTk0",
  },
};

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main className="page-content-scale pt-[calc(3.5rem/var(--page-content-scale))] md:pt-[calc(6rem/var(--page-content-scale))]">
        <LandingHome />
      </main>
      <div className="mx-auto max-w-4xl px-4 pb-4 md:pb-5">
        <AdBanner
          adSlotId={ADSENSE_SLOTS.homeFooter}
          adClientId={ADSENSE_CLIENT_ID || undefined}
          className="w-full"
        />
      </div>
      <Footer />
    </div>
  );
}
