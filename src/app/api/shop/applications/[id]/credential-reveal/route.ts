import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSideShopAdmin } from "@/lib/side-shop/admin";
import { openShopSecret } from "@/lib/side-shop/credentials";

/** POST — 운영자가 디자인 비밀번호를 한 번 열람하고 기록을 남긴다. */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id) {
    return NextResponse.json({ error: "신청 ID가 필요합니다." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }
  if (!isSideShopAdmin(user)) {
    return NextResponse.json({ error: "운영자만 열람할 수 있습니다." }, { status: 403 });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "서버 설정 오류(service role)." }, { status: 500 });
  }

  const { data, error } = await (admin as any)
    .from("shop_applications")
    .select("id, cafe24_design_login_id, cafe24_design_login_password")
    .eq("id", id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "신청을 찾을 수 없습니다." }, { status: 404 });
  if (!data.cafe24_design_login_password) {
    return NextResponse.json({ error: "비밀번호가 폐기되었거나 없습니다." }, { status: 410 });
  }

  const { error: logError } = await (admin as any).from("shop_credential_access_log").insert({
    application_id: id,
    admin_user_id: user.id,
    action: "reveal",
  });
  if (logError) {
    return NextResponse.json({ error: logError.message }, { status: 500 });
  }

  return NextResponse.json({
    data: {
      login_id: data.cafe24_design_login_id ?? "",
      password: openShopSecret(String(data.cafe24_design_login_password)),
    },
  });
}
