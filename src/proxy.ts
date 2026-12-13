import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";
import { getPublicSiteOriginFromRequest } from "@/lib/public-site-url";
import {
  isShopHost,
  SIDE_SHOP_BASE_PATH,
  SIDE_SYNC_ORIGIN,
} from "@/lib/side-shop/constants";

const AUTH_ROUTES = ["/login", "/signup", "/forgot-password"];
const PROTECTED_ROUTES = ["/onboarding", "/projects", "/workspace", "/profile", "/notifications", "/dashboard"];
const PROJECTS_PATH = "/projects";
const ONBOARDING_PATH = "/onboarding";

/** shop 호스트 → 메인 오리진으로 리다이렉트 (로그인·OAuth) */
function shouldRedirectShopHostToMain(pathname: string): boolean {
  return isAuthRoute(pathname) || pathname.startsWith("/auth/");
}

/** /api 등은 rewrite하지 않고 동일 배포에서 처리 */
function shouldSkipShopRewrite(pathname: string): boolean {
  return (
    shouldRedirectShopHostToMain(pathname) ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/")
  );
}

/** shop.sidesync.io → /shop/* rewrite (메인 앱과 동일 배포) */
function shopRewritePath(request: NextRequest): string | null {
  const hostname = request.headers.get("host") ?? "";
  if (!isShopHost(hostname)) return null;

  const pathname = request.nextUrl.pathname;
  if (shouldSkipShopRewrite(pathname)) return null;

  if (pathname === SIDE_SHOP_BASE_PATH || pathname.startsWith(`${SIDE_SHOP_BASE_PATH}/`)) {
    return pathname;
  }

  const suffix = pathname === "/" ? "" : pathname;
  return `${SIDE_SHOP_BASE_PATH}${suffix}`;
}

function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

/**
 * 프로젝트 상세(`/projects/{id}`)만 비로그인 열람 허용.
 * create 및 edit/manage/workspace 등 하위 경로는 인증 유지.
 */
function isPublicProjectDetailPath(pathname: string): boolean {
  const match = pathname.match(/^\/projects\/([^/]+)\/?$/);
  if (!match) return false;
  const segment = match[1];
  return segment !== "create";
}

function isProtectedRoute(pathname: string): boolean {
  if (isPublicProjectDetailPath(pathname)) return false;
  return PROTECTED_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

function isShopAppPath(pathname: string): boolean {
  return pathname === SIDE_SHOP_BASE_PATH || pathname.startsWith(`${SIDE_SHOP_BASE_PATH}/`);
}

export async function proxy(request: NextRequest) {
  const hostname = request.headers.get("host") ?? "";
  const pathnameEarly = request.nextUrl.pathname;

  // shop 서브도메인 로그인·OAuth → 메인 오리진 ( /shop/login 404 방지 )
  if (isShopHost(hostname) && shouldRedirectShopHostToMain(pathnameEarly)) {
    const target = new URL(pathnameEarly + request.nextUrl.search, SIDE_SYNC_ORIGIN);
    return NextResponse.redirect(target);
  }

  const rewrittenShopPath = shopRewritePath(request);
  const isShopRequest = rewrittenShopPath !== null;
  const effectivePath = rewrittenShopPath ?? request.nextUrl.pathname;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const isConfigured =
    supabaseUrl &&
    supabaseUrl !== "https://placeholder.supabase.co" &&
    supabaseAnonKey &&
    supabaseAnonKey !== "placeholder-key";

  if (!isConfigured) {
    if (isShopRequest && rewrittenShopPath !== request.nextUrl.pathname) {
      const url = request.nextUrl.clone();
      url.pathname = rewrittenShopPath;
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }

  let response: NextResponse;
  if (isShopRequest && rewrittenShopPath !== request.nextUrl.pathname) {
    const url = request.nextUrl.clone();
    url.pathname = rewrittenShopPath;
    response = NextResponse.rewrite(url);
  } else {
    response = NextResponse.next({ request });
  }

  const supabase = createServerClient<Database>(supabaseUrl!, supabaseAnonKey!, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // 인증 쿠키가 없는 방문자(크롤러 포함)는 Supabase 네트워크 호출을 생략해 TTFB를 줄입니다.
  const hasAuthCookie = request.cookies
    .getAll()
    .some((c) => c.name.startsWith("sb-") && c.name.includes("-auth-token"));
  const user = hasAuthCookie ? (await supabase.auth.getUser()).data.user : null;
  const siteOrigin = getPublicSiteOriginFromRequest(request);

  // Side Shop 공개 경로 — 세션 갱신만 하고 인증 가드는 제외
  if (isShopRequest || isShopAppPath(effectivePath)) {
    return response;
  }

  const pathname = request.nextUrl.pathname;

  if (user) {
    const applyCookiesToRedirect = (redirectResponse: NextResponse) => {
      response.cookies.getAll().forEach((cookie) => {
        redirectResponse.cookies.set(cookie.name, cookie.value);
      });
      return redirectResponse;
    };

    if (isAuthRoute(pathname)) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("tech_stack")
        .eq("id", user.id)
        .single();

      const techStack = (profile as { tech_stack?: unknown } | null)?.tech_stack ?? [];
      const hasTechStack = Array.isArray(techStack) && techStack.length > 0;

      const redirectUrl = hasTechStack
        ? new URL(PROJECTS_PATH, siteOrigin)
        : new URL(ONBOARDING_PATH, siteOrigin);
      return applyCookiesToRedirect(NextResponse.redirect(redirectUrl));
    }

    if (pathname.startsWith(ONBOARDING_PATH)) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("tech_stack")
        .eq("id", user.id)
        .single();

      const techStack = (profile as { tech_stack?: unknown } | null)?.tech_stack ?? [];
      const hasTechStack = Array.isArray(techStack) && techStack.length > 0;

      if (hasTechStack) {
        return applyCookiesToRedirect(
          NextResponse.redirect(new URL(PROJECTS_PATH, siteOrigin))
        );
      }
    }

    if (pathname === PROJECTS_PATH || pathname === `${PROJECTS_PATH}/`) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("tech_stack")
        .eq("id", user.id)
        .single();

      const techStack = (profile as { tech_stack?: unknown } | null)?.tech_stack ?? [];
      const hasTechStack = Array.isArray(techStack) && techStack.length > 0;

      if (!hasTechStack) {
        return applyCookiesToRedirect(
          NextResponse.redirect(new URL(ONBOARDING_PATH, siteOrigin))
        );
      }
    }
  } else {
    if (isProtectedRoute(pathname)) {
      const loginUrl = new URL("/login", siteOrigin);
      loginUrl.searchParams.set("redirectTo", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return response;
}

export const config = {
  matcher: [
    // ads.txt는 AdSense·IAB 검증용 정적 파일 — Supabase 세션 처리를 거치지 않게 함
    // robots.txt·sitemap.xml은 호스트(메인/shop)별로 라우트에서 직접 응답
    "/((?!_next/static|_next/image|favicon.ico|ads\\.txt$|robots\\.txt$|sitemap\\.xml$|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
