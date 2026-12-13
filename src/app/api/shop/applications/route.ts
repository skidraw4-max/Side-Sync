import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSideShopAdmin } from "@/lib/side-shop/admin";

/** GET — 운영자: 전체 신청 목록 */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }
  if (!isSideShopAdmin(user)) {
    return NextResponse.json({ error: "운영자만 조회할 수 있습니다." }, { status: 403 });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "서버 설정 오류(service role)." }, { status: 500 });
  }

  const { data, error } = await (admin as any)
    .from("shop_applications")
    .select(
      "id, status, template_id, color_preset_id, font_preset_id, ui_preset_id, cafe24_store_url, cafe24_design_login_id, cafe24_design_login_password, business_name, brand_name, tagline, contact_email, contact_phone, submitted_at, approved_at, published_at, revision_note, admin_note, created_at, updated_at, user_id, handoff_status, handoff_checklist, cafe24_applied_at, customer_confirmed_at, post_publish_revision_limit, post_publish_revisions_used, revision_cycle_after_publish, last_mail_error, last_mail_event"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const ids = (data ?? []).map((row: { id: string }) => row.id);
  const sitesByApp: Record<
    string,
    { slug: string; status: string; preview_token: string | null; pending_preview_token: string | null }
  > = {};

  if (ids.length > 0) {
    const { data: sites } = await (admin as any)
      .from("shop_sites")
      .select("application_id, slug, status, preview_token, pending_preview_token")
      .in("application_id", ids);

    for (const s of sites ?? []) {
      sitesByApp[String(s.application_id)] = {
        slug: String(s.slug),
        status: String(s.status),
        preview_token: s.preview_token ? String(s.preview_token) : null,
        pending_preview_token: s.pending_preview_token ? String(s.pending_preview_token) : null,
      };
    }
  }

  const rows = (data ?? []).map((row: Record<string, unknown>) => {
    const { cafe24_design_login_password: sealed, ...rest } = row;
    return {
      ...rest,
      has_design_password: Boolean(sealed),
      site: sitesByApp[String(row.id)] ?? null,
    };
  });

  return NextResponse.json({ data: rows });
}
