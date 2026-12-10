import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { uiFromLegacyTemplateId } from "@/lib/side-shop/presets";
import { SIDE_SHOP_TEMPLATES } from "@/lib/side-shop/constants";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return SIDE_SHOP_TEMPLATES.map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  return { title: `템플릿 · ${id}`, robots: { index: false, follow: false } };
}

/** 구 단일 템플릿 URL → 축 조합 미리보기로 리다이렉트 */
export default async function LegacyTemplateRedirectPage({ params }: PageProps) {
  const { id } = await params;
  const ui = uiFromLegacyTemplateId(id);
  redirect(`/shop/templates/preview?color=navy-blue&font=pretendard&ui=${ui}`);
}
