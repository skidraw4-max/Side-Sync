import type { Metadata } from "next";
import "@fontsource/pretendard";
import "./globals.css";
import Providers from "@/components/Providers";
import ConsentManager from "@/components/ConsentManager";
import { ADSENSE_NPA_INLINE_SCRIPT } from "@/lib/consent";

export const metadata: Metadata = {
  metadataBase: new URL("https://sidesync.io"),
  // Bing Webmaster Tools 소유확인 (shop 레이아웃은 other 로 별도 지정)
  verification: { other: { "msvalidate.01": "CF9A45A41DDCFEE337C0D9EF8AAEBC6C" } },
  title: {
    default: "Side-Sync | 사이드 프로젝트 탐색·팀 빌딩·링크드인 활동 확인서",
    template: "%s | Side-Sync",
  },
  description:
    "사이드 프로젝트 모집 탐색, 지원·수락 기반 팀 빌딩, 워크스페이스 협업, 완주 후 링크드인 연동 활동 확인서까지. Side-Sync에서 아이디어를 팀과 함께 완성하세요.",
  themeColor: "#0F1A2A",
  keywords: [
    "사이드 프로젝트",
    "팀 빌딩",
    "프로젝트 탐색",
    "개발자 매칭",
    "디자이너 찾기",
    "AI 팀 빌딩",
    "협업 툴",
    "프로젝트 관리",
    "링크드인 증명서",
    "활동 확인서",
  ],
  // canonical·og:url은 페이지별로 지정합니다. (루트에 두면 모든 하위 페이지가 홈을 canonical로 상속)
  openGraph: {
    title: "Side-Sync | 사이드 프로젝트 탐색·팀 빌딩·링크드인 활동 확인서",
    description:
      "프로젝트 탐색, 팀 빌딩, 워크스페이스 협업, 링크드인 연동 활동 확인서까지 한곳에서.",
    siteName: "Side-Sync",
    locale: "ko_KR",
    images: [{ url: "/images/og-image.png" }],
  },
};

/**
 * 루트 레이아웃은 쿠키·세션을 읽지 않습니다. (읽으면 모든 페이지가 동적 렌더링이 되어 캐시 불가)
 * 로그인 상태는 클라이언트(Header 등)에서 supabase.auth로 확인합니다.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        {/* 동의 전에는 비맞춤 광고만 요청 (adsbygoogle.js 로드 전에 플래그 세팅) */}
        <script dangerouslySetInnerHTML={{ __html: ADSENSE_NPA_INLINE_SCRIPT }} />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2237287742271246"
          crossOrigin="anonymous"
        />
      </head>
      <body className="antialiased font-sans">
        <Providers>{children}</Providers>
        <ConsentManager gaId={process.env.NEXT_PUBLIC_GA_ID} />
      </body>
    </html>
  );
}
