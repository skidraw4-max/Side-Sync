import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  exchangeCafe24Code,
  fetchCafe24Store,
} from "@/lib/side-shop/cafe24";
import { SIDE_SYNC_ORIGIN } from "@/lib/side-shop/constants";

/** GET — Cafe24 OAuth 콜백: 토큰 저장 후 /shop/my 로 이동 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  const fail = (msg: string) =>
    NextResponse.redirect(
      `${SIDE_SYNC_ORIGIN}/shop/my?cafe24=error&message=${encodeURIComponent(msg)}`
    );

  if (error) return fail(error);
  if (!code || !state) return fail("인가 코드가 없습니다.");

  const cookieStore = await cookies();
  const saved = cookieStore.get("cafe24_oauth_state")?.value;
  if (!saved || saved !== state) return fail("state 검증 실패. 다시 연결해 주세요.");

  let parsed: { u?: string; m?: string };
  try {
    parsed = JSON.parse(Buffer.from(state, "base64url").toString("utf8")) as {
      u?: string;
      m?: string;
    };
  } catch {
    return fail("state 파싱 실패");
  }

  const userId = parsed.u;
  const mallId = parsed.m;
  if (!userId || !mallId) return fail("state 정보 부족");

  const admin = createAdminClient();
  if (!admin) return fail("서버 설정 오류");

  try {
    const token = await exchangeCafe24Code(mallId, code);
    const storeJson = await fetchCafe24Store(mallId, token.access_token);
    const now = new Date().toISOString();

    const { error: upsertError } = await (admin as any)
      .from("shop_cafe24_connections")
      .upsert(
        {
          user_id: userId,
          mall_id: mallId,
          access_token: token.access_token,
          refresh_token: token.refresh_token ?? null,
          expires_at: token.expires_at ?? null,
          scopes: token.scopes ?? null,
          store_snapshot: storeJson,
          updated_at: now,
        },
        { onConflict: "user_id,mall_id" }
      );

    if (upsertError) return fail(upsertError.message);

    const res = NextResponse.redirect(
      `${SIDE_SYNC_ORIGIN}/shop/my?cafe24=connected`
    );
    res.cookies.set("cafe24_oauth_state", "", { path: "/", maxAge: 0 });
    return res;
  } catch (err) {
    return fail(err instanceof Error ? err.message : "연결 실패");
  }
}
