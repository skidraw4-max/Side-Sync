import type { Metadata } from "next";
import Header from "@/components/Header";
import LandingHome from "@/components/landing/LandingHome";
import Footer from "@/components/Footer";
import AdBanner from "@/components/AdBanner";
import { ADSENSE_CLIENT_ID, ADSENSE_SLOTS } from "@/lib/ads-config";

/** 정적 생성 + 60초마다 갱신(ISR). 모집 중 프로젝트 카드는 서버에서 렌더링됩니다. */
export const revalidate = 60;

export const metadata: Metadata = {
  title: {
    absolute: "Side-Sync | 본업은 그대로, 새로운 가능성은 함께",
  },
  description:
    "본업을 유지하면서 사이드 프로젝트를 수주하고, 함께할 사람을 모아 결과물까지 이어 가세요. 탐색·지원·팀 빌딩·워크스페이스.",
  alternates: {
    canonical: "https://sidesync.io",
  },
  openGraph: {
    title: "Side-Sync | 본업은 그대로, 새로운 가능성은 함께",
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
    <div className="min-h-screen bg-[#0F1A2A]">
      <Header />
      <main className="page-content-scale pt-[calc(3.75rem/var(--page-content-scale))] md:pt-[calc(5.25rem/var(--page-content-scale))]">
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
