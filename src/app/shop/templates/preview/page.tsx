import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  isColorPresetId,
  isFontPresetId,
  isUiPresetId,
  getColorPreset,
  getFontPreset,
  getUiPreset,
} from "@/lib/side-shop/presets";
import { buildComboPreviewContent } from "@/lib/side-shop/site-content";
import { ShopSiteView } from "@/components/shop/ShopSiteView";

export const metadata: Metadata = {
  title: "조합 미리보기",
  robots: { index: false, follow: false },
};

interface PageProps {
  searchParams: Promise<{ color?: string; font?: string; ui?: string }>;
}

/** 전체 화면 조합 미리보기 */
export default async function ShopComboPreviewPage({ searchParams }: PageProps) {
  const { color, font, ui } = await searchParams;
  if (!color || !font || !ui) notFound();
  if (!isColorPresetId(color) || !isFontPresetId(font) || !isUiPresetId(ui)) {
    notFound();
  }

  const content = buildComboPreviewContent({
    color_preset_id: color,
    font_preset_id: font,
    ui_preset_id: ui,
  });

  return (
    <div>
      <div className="sticky top-0 z-20 border-b border-[#356AE6]/40 bg-[#14263D]/95 px-4 py-3 backdrop-blur md:px-6">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-bold tracking-wide text-[#8EB4FF]">
              COMBO PREVIEW · SAMPLE
            </p>
            <p className="text-sm font-semibold text-[#F3F5F8]">
              {getColorPreset(color).name} · {getFontPreset(font).name} ·{" "}
              {getUiPreset(ui).name}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/shop/templates"
              className="inline-flex min-h-9 items-center justify-center rounded-xl border border-[#2E425C] bg-[#1A2B42] px-3 text-xs font-semibold text-[#F3F5F8]"
            >
              다시 조합
            </Link>
            <Link
              href={`/shop/apply?color=${color}&font=${font}&ui=${ui}`}
              className="inline-flex min-h-9 items-center justify-center rounded-xl bg-[#356AE6] px-3 text-xs font-semibold text-white"
            >
              이 조합으로 신청
            </Link>
          </div>
        </div>
      </div>
      <ShopSiteView content={content} status="published" />
    </div>
  );
}
