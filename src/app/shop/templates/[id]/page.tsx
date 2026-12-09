import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SIDE_SHOP_TEMPLATES } from "@/lib/side-shop/constants";
import {
  buildConceptSample,
  isValidConceptTemplateId,
} from "@/lib/side-shop/concept-samples";
import { ShopSiteView } from "@/components/shop/ShopSiteView";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return SIDE_SHOP_TEMPLATES.map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const meta = SIDE_SHOP_TEMPLATES.find((t) => t.id === id);
  return {
    title: meta ? `컨셉 · ${meta.name}` : "컨셉 템플릿",
    description: meta?.summary ?? "회사 홈페이지 컨셉 템플릿 미리보기",
    robots: { index: false, follow: false },
  };
}

/** 컨셉 템플릿 풀스크린 미리보기 (샘플 데이터) */
export default async function ShopConceptTemplatePage({ params }: PageProps) {
  const { id } = await params;
  if (!isValidConceptTemplateId(id)) notFound();

  const content = buildConceptSample(id);
  if (!content) notFound();

  const meta = SIDE_SHOP_TEMPLATES.find((t) => t.id === id)!;

  return (
    <div>
      <div className="sticky top-0 z-20 border-b border-[#356AE6]/40 bg-[#14263D]/95 px-4 py-3 backdrop-blur md:px-6">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-bold tracking-wide text-[#8EB4FF]">
              CONCEPT PREVIEW · SAMPLE
            </p>
            <p className="text-sm font-semibold text-[#F3F5F8]">
              {meta.name}
              <span className="ml-2 text-xs font-normal text-slate-400">
                샘플 콘텐츠입니다
              </span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/shop/templates"
              className="inline-flex min-h-9 items-center justify-center rounded-xl border border-[#2E425C] bg-[#1A2B42] px-3 text-xs font-semibold text-[#F3F5F8] hover:bg-[#223550]"
            >
              템플릿 목록
            </Link>
            <Link
              href={`/shop/apply?template=${id}`}
              className="inline-flex min-h-9 items-center justify-center rounded-xl bg-[#356AE6] px-3 text-xs font-semibold text-white hover:bg-[#2B5AD4]"
            >
              이 템플릿으로 신청
            </Link>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-2 border-b border-[#2E425C] bg-[#0F1A2A] px-4 py-2">
        {SIDE_SHOP_TEMPLATES.map((t) => (
          <Link
            key={t.id}
            href={`/shop/templates/${t.id}`}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
              t.id === id
                ? "bg-[#356AE6] text-white"
                : "border border-[#2E425C] text-slate-400 hover:bg-[#1A2B42] hover:text-[#F3F5F8]"
            }`}
          >
            {t.name}
          </Link>
        ))}
      </div>

      <ShopSiteView content={content} status="published" />
    </div>
  );
}
