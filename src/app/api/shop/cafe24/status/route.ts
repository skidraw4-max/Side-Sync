import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCafe24EnvConfig } from "@/lib/side-shop/cafe24";

/** GET — 내 Cafe24 연결 상태(토큰 제외) + 앱 설정 여부 */
export async function GET() {
  const cfg = getCafe24EnvConfig();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json({
      configured: cfg.configured,
      connections: [],
      error: "service role 미설정",
    });
  }

  const { data, error } = await (admin as any)
    .from("shop_cafe24_connections")
    .select("id, mall_id, scopes, expires_at, store_snapshot, updated_at, created_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const connections = (data ?? []).map((row: Record<string, unknown>) => {
    const snap = (row.store_snapshot ?? {}) as Record<string, unknown>;
    const store = (snap.store ?? snap) as Record<string, unknown>;
    return {
      id: row.id,
      mall_id: row.mall_id,
      scopes: row.scopes,
      expires_at: row.expires_at,
      updated_at: row.updated_at,
      shop_name: store.shop_name ?? null,
      company_name: store.company_name ?? null,
      base_domain: store.base_domain ?? null,
    };
  });

  return NextResponse.json({
    configured: cfg.configured,
    redirect_uri: cfg.redirectUri,
    connections,
  });
}
