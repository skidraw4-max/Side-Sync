import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { notifyShopEvent, saveShopMailResult } from "@/lib/side-shop/mail";

interface ConfirmBody {
  id?: string;
}

/** POST — 고객이 카페24 반영을 확인하고, 디자인 비밀번호를 폐기한다. */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  let body: ConfirmBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const id = body.id?.trim();
  if (!id) return NextResponse.json({ error: "신청 ID가 필요합니다." }, { status: 400 });

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "서버 설정 오류(service role)." }, { status: 500 });
  }

  const { data, error } = await (admin as any)
    .from("shop_applications")
    .select("id, user_id, brand_name, contact_email, handoff_status, cafe24_design_login_password")
    .eq("id", id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data || data.user_id !== user.id) {
    return NextResponse.json({ error: "신청을 찾을 수 없습니다." }, { status: 404 });
  }
  if (data.handoff_status === "confirmed") {
    return NextResponse.json({ data: { id, handoff_status: "confirmed" } });
  }
  if (data.handoff_status !== "applied") {
    return NextResponse.json(
      { error: "운영자가 몰 반영을 표시한 뒤에 확인할 수 있습니다." },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const { error: updateError } = await (admin as any)
    .from("shop_applications")
    .update({
      handoff_status: "confirmed",
      customer_confirmed_at: now,
      cafe24_design_login_password: null,
      updated_at: now,
    })
    .eq("id", id);

  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 });

  if (data.cafe24_design_login_password) {
    await (admin as any).from("shop_credential_access_log").insert({
      application_id: id,
      admin_user_id: user.id,
      action: "discard",
    });
  }

  const mail = await notifyShopEvent({
    event: "handoff_confirmed",
    brandName: data.brand_name ?? "",
    contactEmail: data.contact_email,
  });
  await saveShopMailResult(admin, id, mail);

  return NextResponse.json({ data: { id, handoff_status: "confirmed" } });
}
