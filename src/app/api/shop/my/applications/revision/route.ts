import { NextResponse } from "next/server";
import { rateLimit, tooManyRequests } from "@/lib/api-guard";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { deliverShopMail } from "@/lib/side-shop/mail";

interface RevisionBody {
  id?: string;
  note?: string;
}

/** POST — 게시 후 무료 수정 요청. 공개 사이트는 유지한다. */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  // 사용자당 10분 윈도우 요청 제한 (남용·중복 클릭 방지)
  const limited = await rateLimit(`shop-revision:${user.id}`, 10, 10 * 60 * 1000);
  if (!limited.ok) return tooManyRequests(limited.retryAfterSec);

  let body: RevisionBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const id = body.id?.trim();
  const note = body.note?.trim() ?? "";
  if (!id) return NextResponse.json({ error: "신청 ID가 필요합니다." }, { status: 400 });
  if (!note) return NextResponse.json({ error: "수정 내용을 입력해 주세요." }, { status: 400 });

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "서버 설정 오류(service role)." }, { status: 500 });
  }

  const { data, error } = await (admin as any)
    .from("shop_applications")
    .select(
      "id, user_id, status, brand_name, contact_email, post_publish_revision_limit, post_publish_revisions_used"
    )
    .eq("id", id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data || data.user_id !== user.id) {
    return NextResponse.json({ error: "신청을 찾을 수 없습니다." }, { status: 404 });
  }
  if (data.status !== "published") {
    return NextResponse.json({ error: "게시된 신청만 수정을 요청할 수 있습니다." }, { status: 400 });
  }

  const limit = Number(data.post_publish_revision_limit ?? 1);
  const used = Number(data.post_publish_revisions_used ?? 0);
  if (used >= limit) {
    return NextResponse.json(
      { error: "게시 후 무료 수정을 모두 사용했습니다. 추가 수정은 운영팀에 문의해 주세요." },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const { error: updateError } = await (admin as any)
    .from("shop_applications")
    .update({
      status: "needs_revision",
      revision_note: note,
      revision_cycle_after_publish: true,
      updated_at: now,
    })
    .eq("id", id);

  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 });

  await deliverShopMail(admin, id, {
    event: "revision_requested",
    brandName: data.brand_name ?? "",
    contactEmail: data.contact_email,
    note,
    applicationId: id,
  });

  return NextResponse.json({ data: { id, status: "needs_revision" } });
}
