import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";
import { getPublicSiteOriginFromRequest } from "@/lib/public-site-url";
import { isShopHost, SIDE_SHOP_BASE_PATH } from "@/lib/side-shop/constants";

const AUTH_ROUTES = ["/login", "/signup", "/forgot-password"];
const PROTECTED_ROUTES = ["/onboarding", "/projects", "/workspace", "/profile", "/notifications"];
const PROJECTS_PATH = "/projects";
const ONBOARDING_PATH = "/onboarding";

/** shop.sidesync.io → /shop/* rewrite (메인 앱과 동일 배포) */
function rewriteShopHost(request: NextRequest): NextResponse | null {
  const hostname = request.headers.get("host") ?? "";
  if (!isShopHost(hostname)) return null;

  const url = request.nextUrl.clone();
  if (url.pathname === SIDE_SHOP_BASE_PATH || url.pathname.startsWith(`${SIDE_SHOP_BASE_PATH}/`)) {
    return NextResponse.next();
  }

  const suffix = url.pathname === "/" ? "" : url.pathname;
  url.pathname = `${SIDE_SHOP_BASE_PATH}${suffix}`;
  return NextResponse.rewrite(url);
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

export async function middleware(request: NextRequest) {
  const shopRewrite = rewriteShopHost(request);
  if (shopRewrite) {
    return shopRewrite;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const isConfigured =
    supabaseUrl &&
    supabaseUrl !== "https://placeholder.supabase.co" &&
    supabaseAnonKey &&
    supabaseAnonKey !== "placeholder-key";

  if (!isConfigured) {
    return NextResponse.next();
  }

  const response = NextResponse.next({ request });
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

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const pathname = request.nextUrl.pathname;
  const siteOrigin = getPublicSiteOriginFromRequest(request);

  // Side Shop 공개 경로 — 인증 가드 제외
  if (pathname === SIDE_SHOP_BASE_PATH || pathname.startsWith(`${SIDE_SHOP_BASE_PATH}/`)) {
    return response;
  }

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
    "/((?!_next/static|_next/image|favicon.ico|ads\\.txt$|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
