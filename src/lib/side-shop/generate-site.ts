import { randomUUID } from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import {
  buildSiteContent,
  buildSiteSlug,
  type ShopApplicationRow,
} from "@/lib/side-shop/site-content";

type AdminDb = SupabaseClient<Database>;

export interface GenerateSiteResult {
  siteId: string;
  slug: string;
  previewToken: string;
  previewPath: string;
  /** 공개 페이지는 유지하고 수정본만 pending에 둔 경우 */
  replacesPreviousLink: boolean;
}

/**
 * 승인 직후 템플릿 content로 shop_sites 미리보기 행 생성/갱신.
 * service role 클라이언트 전제.
 */
export async function generateShopSitePreview(
  db: AdminDb,
  application: ShopApplicationRow
): Promise<GenerateSiteResult> {
  const content = buildSiteContent(application);
  const templateId = content.template_id;
  if (!templateId) {
    throw new Error("템플릿(UI 프리셋)이 선택되지 않았습니다.");
  }
  const slug = buildSiteSlug(content.brand_name, application.id);
  const previewToken = randomUUID().replace(/-/g, "");
  const now = new Date().toISOString();

  const { data: existing } = await (db as any)
    .from("shop_sites")
    .select("id, slug, status")
    .eq("application_id", application.id)
    .maybeSingle();

  if (existing?.id && existing.status === "published") {
    const { data, error } = await (db as any)
      .from("shop_sites")
      .update({
        pending_content: content,
        pending_preview_token: previewToken,
        updated_at: now,
      })
      .eq("id", existing.id)
      .select("id, slug")
      .single();

    if (error) throw new Error(error.message || "수정 미리보기 저장 실패");

    return {
      siteId: String(data.id),
      slug: String(data.slug),
      previewToken,
      previewPath: `/shop/s/${data.slug}?token=${previewToken}`,
      replacesPreviousLink: true,
    };
  }

  if (existing?.id) {
    const { data, error } = await (db as any)
      .from("shop_sites")
      .update({
        template_id: templateId,
        status: "preview",
        preview_token: previewToken,
        content,
        pending_content: null,
        pending_preview_token: null,
        updated_at: now,
      })
      .eq("id", existing.id)
      .select("id, slug")
      .single();

    if (error) throw new Error(error.message || "사이트 갱신 실패");

    return {
      siteId: String(data.id),
      slug: String(data.slug),
      previewToken,
      previewPath: `/shop/s/${data.slug}?token=${previewToken}`,
      replacesPreviousLink: false,
    };
  }

  const { data, error } = await (db as any)
    .from("shop_sites")
    .insert({
      application_id: application.id,
      slug,
      template_id: templateId,
      status: "preview",
      preview_token: previewToken,
      content,
      created_at: now,
      updated_at: now,
    })
    .select("id, slug")
    .single();

  if (error) throw new Error(error.message || "사이트 생성 실패");

  return {
    siteId: String(data.id),
    slug: String(data.slug),
    previewToken,
    previewPath: `/shop/s/${data.slug}?token=${previewToken}`,
    replacesPreviousLink: false,
  };
}
