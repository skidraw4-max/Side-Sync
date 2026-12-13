import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { isShopHost, SIDE_SHOP_ORIGIN } from "@/lib/side-shop/constants";

const MAIN_ORIGIN = "https://sidesync.io";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = (await headers()).get("host") ?? "";

  // shop.sidesync.io — 개인 신청·운영·고객 사이트 미리보기는 크롤링 제외
  if (isShopHost(host)) {
    return {
      rules: {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/my", "/admin", "/s/", "/templates/preview"],
      },
      sitemap: `${SIDE_SHOP_ORIGIN}/sitemap.xml`,
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/dashboard",
        "/onboarding",
        "/profile",
        "/notifications",
        "/workspace",
        "/auth/",
        "/shop/admin",
        "/shop/my",
        "/shop/s/",
        "/projects/create",
        "/projects/*/workspace",
        "/projects/*/manage",
        "/projects/*/edit",
        "/projects/*/evaluate",
      ],
    },
    sitemap: `${MAIN_ORIGIN}/sitemap.xml`,
  };
}
