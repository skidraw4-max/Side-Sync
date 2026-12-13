import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { shopTransitionError } from "@/lib/side-shop/transitions";
import { isSideShopAdmin } from "@/lib/side-shop/admin";
import { generateShopSitePreview } from "@/lib/side-shop/generate-site";
import {
  isHandoffChecklistComplete,
  parseHandoffChecklist,
  type ShopHandoffChecklist,
} from "@/lib/side-shop/handoff";
import { deliverShopMail, type ShopMailEvent, type ShopMailInput } from "@/lib/side-shop/mail";
import { SIDE_SHOP_ORIGIN } from "@/lib/side-shop/constants";
import type { ShopApplicationRow } from "@/lib/side-shop/site-content";

type AdminAction =
  | "in_review"
  | "approve"
  | "needs_revision"
  | "reject"
  | "publish"
  | "save_checklist"
  | "mark_applied"
  | "discard_credential"
  | "resend_mail";

interface PatchBody {
  action?: AdminAction;
  admin_note?: string;
  revision_note?: string;
  checklist?: Partial<ShopHandoffChecklist>;
}

/**
 * PATCH — 운영 승인/반려/보완/게시
 * approve 시 템플릿 미리보기(shop_sites)까지 생성
 */
export async function PATCH(
  request: Request,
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
    return NextResponse.json({ error: "운영자만 처리할 수 있습니다." }, { status: 403 });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "서버 설정 오류(service role)." }, { status: 500 });
  }

  let body: PatchBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const action = body.action;
  if (
    action !== "in_review" &&
    action !== "approve" &&
    action !== "needs_revision" &&
    action !== "reject" &&
    action !== "publish" &&
    action !== "save_checklist" &&
    action !== "mark_applied" &&
    action !== "discard_credential" &&
    action !== "resend_mail"
  ) {
    return NextResponse.json({ error: "지원하지 않는 action입니다." }, { status: 400 });
  }

  const revisionNote =
    typeof body.revision_note === "string" ? body.revision_note.trim() : "";
  const adminNote = typeof body.admin_note === "string" ? body.admin_note.trim() : "";

  if (action === "needs_revision" && !revisionNote) {
    return NextResponse.json({ error: "보완 요청 사유를 입력해 주세요." }, { status: 400 });
  }
  if (action === "reject" && !adminNote && !revisionNote) {
    return NextResponse.json({ error: "반려 사유를 입력해 주세요." }, { status: 400 });
  }

  const { data: appData, error: selectError } = await (admin as any)
    .from("shop_applications")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (selectError) {
    return NextResponse.json({ error: selectError.message }, { status: 500 });
  }
  if (!appData) {
    return NextResponse.json({ error: "신청을 찾을 수 없습니다." }, { status: 404 });
  }

  const application = appData as ShopApplicationRow;
  const now = new Date().toISOString();

  // 상태를 바꾸는 액션은 현재 상태에서 허용되는 경우에만 수행
  if (
    action === "in_review" ||
    action === "approve" ||
    action === "needs_revision" ||
    action === "reject" ||
    action === "publish"
  ) {
    const transitionError = shopTransitionError(action, application.status);
    if (transitionError) {
      return NextResponse.json({ error: transitionError }, { status: 409 });
    }
  }

  if (action === "resend_mail") {
    const event = application.last_mail_event as ShopMailEvent | null;
    if (!event) {
      return NextResponse.json({ error: "다시 보낼 메일이 없습니다." }, { status: 400 });
    }
    const stored =
      application.last_mail_payload && typeof application.last_mail_payload === "object"
        ? (application.last_mail_payload as Partial<ShopMailInput>)
        : {};
    await deliverShopMail(admin, id, {
      event,
      brandName: stored.brandName || application.brand_name || "",
      contactEmail: stored.contactEmail ?? application.contact_email,
      note: stored.note ?? application.revision_note,
      previewUrl: stored.previewUrl ?? null,
      publicUrl: stored.publicUrl ?? null,
      storeUrl: stored.storeUrl ?? application.cafe24_store_url,
      applicationId: id,
      replacesPreviousLink: stored.replacesPreviousLink === true,
    });
    return NextResponse.json({ data: { id, resent: event } });
  }

  if (action === "save_checklist" || action === "mark_applied") {
    const checklist = parseHandoffChecklist({
      ...parseHandoffChecklist(application.handoff_checklist),
      ...body.checklist,
    });
    if (action === "save_checklist") {
      const { error } = await (admin as any)
        .from("shop_applications")
        .update({ handoff_checklist: checklist, updated_at: now })
        .eq("id", id);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ data: { id, handoff_checklist: checklist } });
    }

    if (!isHandoffChecklistComplete(checklist)) {
      return NextResponse.json(
        { error: "로그인, 메인 교체, 로고·색 확인을 모두 체크해 주세요." },
        { status: 400 }
      );
    }
    if (application.handoff_status === "confirmed") {
      return NextResponse.json({ error: "고객이 이미 반영을 확인했습니다." }, { status: 400 });
    }

    const alreadyApplied = application.handoff_status === "applied";
    const { error } = await (admin as any)
      .from("shop_applications")
      .update({
        handoff_status: "applied",
        handoff_checklist: checklist,
        cafe24_applied_at: application.cafe24_applied_at ?? now,
        updated_at: now,
      })
      .eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    if (!alreadyApplied) {
      await deliverShopMail(admin, id, {
        event: "handoff_applied",
        brandName: application.brand_name ?? "",
        contactEmail: application.contact_email,
        storeUrl: application.cafe24_store_url,
        applicationId: id,
      });
    }
    return NextResponse.json({ data: { id, handoff_status: "applied" } });
  }

  if (action === "discard_credential") {
    const { error } = await (admin as any)
      .from("shop_applications")
      .update({ cafe24_design_login_password: null, updated_at: now })
      .eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    await (admin as any).from("shop_credential_access_log").insert({
      application_id: id,
      admin_user_id: user.id,
      action: "discard",
    });
    return NextResponse.json({ data: { id, credential_discarded: true } });
  }

  if (action === "in_review") {
    const { error } = await (admin as any)
      .from("shop_applications")
      .update({
        status: "in_review",
        admin_note: adminNote || application.admin_note,
        updated_at: now,
      })
      .eq("id", id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ data: { id, status: "in_review" } });
  }

  if (action === "needs_revision") {
    const afterPublish =
      application.status === "published" || application.revision_cycle_after_publish === true;
    const { error } = await (admin as any)
      .from("shop_applications")
      .update({
        status: "needs_revision",
        revision_note: revisionNote,
        admin_note: adminNote || application.admin_note,
        revision_cycle_after_publish: afterPublish,
        updated_at: now,
      })
      .eq("id", id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    await mailCustomer(admin, id, application, "needs_revision", revisionNote);
    return NextResponse.json({ data: { id, status: "needs_revision" } });
  }

  if (action === "reject") {
    const note = adminNote || revisionNote;
    const { error } = await (admin as any)
      .from("shop_applications")
      .update({
        status: "rejected",
        admin_note: note,
        revision_note: revisionNote || application.revision_note,
        updated_at: now,
      })
      .eq("id", id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    await mailCustomer(admin, id, application, "rejected", note);
    return NextResponse.json({ data: { id, status: "rejected" } });
  }

  if (action === "approve") {
    const { error: genMarkError } = await (admin as any)
      .from("shop_applications")
      .update({
        status: "generating",
        approved_at: now,
        admin_note: adminNote || application.admin_note,
        updated_at: now,
      })
      .eq("id", id);

    if (genMarkError) {
      return NextResponse.json({ error: genMarkError.message }, { status: 500 });
    }

    try {
      const site = await generateShopSitePreview(admin, {
        ...application,
        status: "generating",
        approved_at: now,
      });

      const { error: readyError } = await (admin as any)
        .from("shop_applications")
        .update({
          status: "preview_ready",
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);

      if (readyError) {
        await (admin as any)
          .from("shop_applications")
          .update({
            status: "generation_failed",
            admin_note: readyError.message,
            updated_at: new Date().toISOString(),
          })
          .eq("id", id);
        return NextResponse.json({ error: readyError.message }, { status: 500 });
      }

      const previewUrl = `${SIDE_SHOP_ORIGIN}/s/${site.slug}?token=${site.previewToken}`;
      await mailCustomer(admin, id, application, "preview_ready", null, {
        previewUrl,
        replacesPreviousLink: site.replacesPreviousLink,
      });
      return NextResponse.json({
        data: {
          id,
          status: "preview_ready",
          site,
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "미리보기 생성 실패";
      await (admin as any)
        .from("shop_applications")
        .update({
          status: "generation_failed",
          admin_note: message,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);
      return NextResponse.json({ error: message }, { status: 500 });
    }
  }

  // publish
  const { data: siteRow } = await (admin as any)
    .from("shop_sites")
    .select("id, slug, status, published_at, pending_content")
    .eq("application_id", id)
    .maybeSingle();

  if (!siteRow?.id) {
    return NextResponse.json(
      { error: "미리보기 사이트가 없습니다. 먼저 승인해 주세요." },
      { status: 400 }
    );
  }

  const publishedAt = now;
  const siteUpdate: Record<string, unknown> = {
    status: "published",
    published_at: siteRow.published_at ?? publishedAt,
    updated_at: publishedAt,
  };
  if (siteRow.pending_content) {
    siteUpdate.content = siteRow.pending_content;
    siteUpdate.pending_content = null;
    siteUpdate.pending_preview_token = null;
  }
  const { error: siteErr } = await (admin as any)
    .from("shop_sites")
    .update(siteUpdate)
    .eq("id", siteRow.id);

  if (siteErr) {
    return NextResponse.json({ error: siteErr.message }, { status: 500 });
  }

  const cycle = application.revision_cycle_after_publish === true;
  const used = Number(application.post_publish_revisions_used ?? 0);
  const { error: appErr } = await (admin as any)
    .from("shop_applications")
    .update({
      status: "published",
      published_at: application.published_at ?? publishedAt,
      post_publish_revisions_used: cycle ? used + 1 : used,
      revision_cycle_after_publish: false,
      updated_at: publishedAt,
    })
    .eq("id", id);

  if (appErr) {
    return NextResponse.json({ error: appErr.message }, { status: 500 });
  }

  const publicUrl = `${SIDE_SHOP_ORIGIN}/s/${siteRow.slug}`;
  await mailCustomer(admin, id, application, "published", null, { publicUrl });

  return NextResponse.json({ data: { id, status: "published" } });
}

async function mailCustomer(
  admin: NonNullable<ReturnType<typeof createAdminClient>>,
  id: string,
  application: ShopApplicationRow,
  event: ShopMailEvent,
  note: string | null,
  extra?: Pick<ShopMailInput, "previewUrl" | "publicUrl" | "replacesPreviousLink">
) {
  await deliverShopMail(admin, id, {
    event,
    brandName: application.brand_name ?? "",
    contactEmail: application.contact_email,
    note,
    storeUrl: application.cafe24_store_url,
    applicationId: id,
    ...extra,
  });
}

/** GET — 운영자: 신청 상세 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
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
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "신청을 찾을 수 없습니다." }, { status: 404 });

  const { cafe24_design_login_password: sealed, ...rest } = data as ShopApplicationRow;
  const { data: site } = await (admin as any)
    .from("shop_sites")
    .select("id, slug, status, preview_token, published_at, updated_at")
    .eq("application_id", id)
    .maybeSingle();

  return NextResponse.json({
    data: {
      ...rest,
      has_design_password: Boolean(sealed),
      site: site ?? null,
    },
  });
}
