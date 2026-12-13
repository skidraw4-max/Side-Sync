import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSideShopAdmin } from "@/lib/side-shop/admin";
import { parseSiteContent } from "@/lib/side-shop/site-content";
import { ShopSiteView } from "@/components/shop/ShopSiteView";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ token?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `사이트 · ${slug}`,
    robots: { index: false, follow: false },
  };
}

/** 생성된 홈·소개 미리보기/게시 페이지 */
export default async function ShopGeneratedSitePage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { token } = await searchParams;

  const admin = createAdminClient();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const db = admin ?? supabase;
  const { data: site } = await (db as any)
    .from("shop_sites")
    .select(
      "id, slug, status, preview_token, pending_preview_token, content, pending_content, application_id, template_id"
    )
    .eq("slug", slug)
    .maybeSingle();

  if (!site) notFound();

  const status = String(site.status) as "preview" | "published" | "archived";
  if (status === "archived") notFound();

  const pendingToken = site.pending_preview_token ? String(site.pending_preview_token) : "";
  const showPending = Boolean(token && pendingToken && token === pendingToken && site.pending_content);

  let allowed = status === "published" || showPending;

  if (!allowed && token && site.preview_token && token === String(site.preview_token)) {
    allowed = true;
  }

  if (!allowed && user) {
    if (isSideShopAdmin(user)) {
      allowed = true;
    } else {
      const ownerDb = admin ?? supabase;
      const { data: app } = await (ownerDb as any)
        .from("shop_applications")
        .select("user_id")
        .eq("id", site.application_id)
        .maybeSingle();
      if (app && String(app.user_id) === user.id) allowed = true;
    }
  }

  if (!allowed) {
    return (
      <div className="px-4 py-16 md:px-6 lg:px-8">
        <div className="mx-auto max-w-[560px] rounded-xl border border-[#2E425C] bg-[#1A2B42] p-8 text-center">
          <h1 className="text-lg font-bold text-[#F3F5F8]">미리보기 권한이 없습니다</h1>
          <p className="mt-2 text-sm text-slate-400">
            게시 전이거나 미리보기 링크가 올바르지 않습니다.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex min-h-10 items-center justify-center rounded-xl bg-[#356AE6] px-5 text-sm font-semibold text-white"
          >
            Side Shop
          </Link>
        </div>
      </div>
    );
  }

  const content = parseSiteContent(showPending ? site.pending_content : site.content);
  if (!content) notFound();

  const viewStatus = showPending || status !== "published" ? "preview" : "published";
  return <ShopSiteView content={content} status={viewStatus} />;
}
