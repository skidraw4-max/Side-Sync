import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

/** GET — 내 Side Shop 신청 목록 (+ 연결 사이트) */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { data, error } = await (supabase as any)
    .from("shop_applications")
    .select(
      "id, status, template_id, color_preset_id, font_preset_id, ui_preset_id, cafe24_store_url, business_name, brand_name, tagline, logo_path, hero_image_paths, revision_note, admin_note, submitted_at, approved_at, published_at, created_at, updated_at, handoff_status, post_publish_revision_limit, post_publish_revisions_used, revision_cycle_after_publish"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const ids = (data ?? []).map((row: { id: string }) => row.id);
  const sitesByApp: Record<
    string,
    {
      slug: string;
      status: string;
      preview_token: string | null;
      pending_preview_token: string | null;
    }
  > = {};

  if (ids.length > 0) {
    // 미리보기 토큰은 소유자 확인 후 admin으로 조회
    const admin = createAdminClient();
    const db = admin ?? supabase;
    const { data: sites } = await (db as any)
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

  const rows = (data ?? []).map((row: Record<string, unknown>) => ({
    ...row,
    site: sitesByApp[String(row.id)] ?? null,
  }));

  return NextResponse.json({ data: rows });
}
