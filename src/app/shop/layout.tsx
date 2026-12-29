import type { Metadata } from "next";
import Link from "next/link";
import ShopBottomNav from "@/components/shop/ShopBottomNav";
import { SIDE_SHOP_ORIGIN, SIDE_SYNC_ORIGIN } from "@/lib/side-shop/constants";

export const metadata: Metadata = {
  // 캐노니컬은 shop 서브도메인 기준. 페이지별 alternates.canonical(상대 경로)이 이 base로 해석됩니다.
  metadataBase: new URL(SIDE_SHOP_ORIGIN),
  title: {
    default: "Side Shop | 카페24 쇼핑몰 홈·소개 제작",
    template: "%s | Side Shop",
  },
  description:
    "회사 홈페이지 템플릿 제작을 신청하세요. 카페24는 직접 준비하고, 디자인 편집 계정을 전달하면 운영팀이 수동 반영합니다.",
  openGraph: {
    title: "Side Shop | 카페24 쇼핑몰 홈·소개 제작",
    description:
      "카페24 몰의 홈·소개 페이지를 템플릿 조합으로 제작합니다. 색·폰트·UI를 고르고 신청하세요.",
    siteName: "Side Shop",
    locale: "ko_KR",
    // 이미지는 같은 폴더의 opengraph-image.tsx(파일 규칙)가 제공합니다.
  },
  // 네이버 서치어드바이저 · Bing Webmaster 소유확인 (shop.sidesync.io)
  other: {
    "naver-site-verification": "901ee2b7fb37e3da9b916ba66565c91a29b609a1",
    "msvalidate.01": "CF9A45A41DDCFEE337C0D9EF8AAEBC6C",
  },
  twitter: {
    card: "summary_large_image",
    title: "Side Shop | 카페24 쇼핑몰 홈·소개 제작",
    description:
      "카페24 몰의 홈·소개 페이지를 템플릿 조합으로 제작합니다. 색·폰트·UI를 고르고 신청하세요.",
  },
};

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0F1A2A] text-[#F3F5F8]">
      {/* 메인 앱 하단탭은 shop에서 /explore 등이 404가 되므로 숨김 */}
      <style>{`nav[data-main-bottom-nav]{display:none !important}`}</style>
      <header className="border-b border-[#2E425C] bg-[#1A2B42]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6 lg:px-8">
          <Link href="/shop" className="text-base font-bold tracking-tight">
            Side Shop
          </Link>
          <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <Link href="/shop/templates" className="text-slate-400 hover:text-[#F3F5F8]">
              템플릿
            </Link>
            <Link href="/shop/cafe24" className="text-slate-400 hover:text-[#F3F5F8]">
              카페24 가이드
            </Link>
            <Link href="/shop/apply" className="font-semibold text-[#356AE6] hover:text-[#2B5AD4]">
              제작 신청
            </Link>
            <Link href="/shop/my" className="text-slate-400 hover:text-[#F3F5F8]">
              내 신청
            </Link>
            <Link
              href={`${SIDE_SYNC_ORIGIN}/shop/admin`}
              className="hidden text-slate-500 hover:text-slate-300 sm:inline"
            >
              운영
            </Link>
            <Link
              href="https://sidesync.io"
              className="text-slate-400 hover:text-[#F3F5F8]"
            >
              Side-Sync
            </Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <ShopBottomNav />
      <footer className="border-t border-[#2E425C] bg-[#1A2B42] px-4 py-8 md:px-6 lg:px-8">
        <div className="mx-auto max-w-[1200px] text-sm text-slate-400">
          <p className="font-semibold text-[#F3F5F8]">Side Shop</p>
          <p className="mt-1">카페24 쇼핑몰 개설 후 홈·소개 페이지 제작 서비스 · shop.sidesync.io</p>
          <p className="mt-3 text-xs text-slate-500">
            Side-Sync 팀 빌딩 플랫폼과 별도 운영됩니다.
          </p>
        </div>
      </footer>
    </div>
  );
}
