import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { createClient } from "@/lib/supabase/server";
import {
  buildCafe24AuthorizeUrl,
  getCafe24EnvConfig,
  parseCafe24MallId,
} from "@/lib/side-shop/cafe24";

interface ConnectBody {
  mall_id?: string;
  store_url?: string;
}

/** POST — Cafe24 OAuth 시작 URL 발급 */
export async function POST(request: Request) {
  const cfg = getCafe24EnvConfig();
  if (!cfg.configured) {
    return NextResponse.json(
      {
        error:
          "Cafe24 앱 키가 없습니다. Vercel에 CAFE24_CLIENT_ID / CAFE24_CLIENT_SECRET을 설정하세요.",
        configured: false,
        redirect_uri: cfg.redirectUri,
      },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  let body: ConnectBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  let mallId = (body.mall_id ?? "").trim().toLowerCase();
  if (!mallId && body.store_url) {
    mallId = parseCafe24MallId(body.store_url) ?? "";
  }
  if (!/^[a-z0-9-]+$/.test(mallId)) {
    return NextResponse.json(
      { error: "mall_id 또는 *.cafe24.com URL이 필요합니다." },
      { status: 400 }
    );
  }

  const nonce = randomBytes(16).toString("hex");
  const state = Buffer.from(
    JSON.stringify({ u: user.id, m: mallId, n: nonce, t: Date.now() }),
    "utf8"
  ).toString("base64url");

  const authorizeUrl = buildCafe24AuthorizeUrl(mallId, state);
  if (!authorizeUrl) {
    return NextResponse.json({ error: "인가 URL 생성 실패" }, { status: 500 });
  }

  const res = NextResponse.json({ authorizeUrl, mall_id: mallId });
  res.cookies.set("cafe24_oauth_state", state, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return res;
}
