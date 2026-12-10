"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  SHOP_COLOR_PRESETS,
  SHOP_FONT_PRESETS,
  SHOP_UI_PRESETS,
  type ShopColorPresetId,
  type ShopFontPresetId,
  type ShopUiPresetId,
} from "@/lib/side-shop/presets";
import { buildComboPreviewContent } from "@/lib/side-shop/site-content";
import { ShopModal } from "@/components/shop/ShopModal";
import { ShopSiteView } from "@/components/shop/ShopSiteView";

export interface ShopAxisSelection {
  color_preset_id: ShopColorPresetId | null;
  font_preset_id: ShopFontPresetId | null;
  ui_preset_id: ShopUiPresetId | null;
}

interface ShopAxisPickerProps {
  value: ShopAxisSelection;
  onChange: (next: ShopAxisSelection) => void;
  /** 신청 폼 안이면 CTA 링크 숨김 */
  embedded?: boolean;
}

type AxisKind = "color" | "font" | "ui";

/** 색·폰트·UI 축 선택 + 예시 팝업 + 조합 미리보기 */
export function ShopAxisPicker({ value, onChange, embedded }: ShopAxisPickerProps) {
  const [modal, setModal] = useState<{
    kind: AxisKind;
    id: string;
  } | null>(null);

  const allSelected = Boolean(
    value.color_preset_id && value.font_preset_id && value.ui_preset_id
  );

  const comboContent = useMemo(() => {
    if (!allSelected) return null;
    return buildComboPreviewContent({
      color_preset_id: value.color_preset_id!,
      font_preset_id: value.font_preset_id!,
      ui_preset_id: value.ui_preset_id!,
    });
  }, [allSelected, value.color_preset_id, value.font_preset_id, value.ui_preset_id]);

  const modalContent = useMemo(() => {
    if (!modal) return null;
    const color = value.color_preset_id ?? "navy-blue";
    const font = value.font_preset_id ?? "pretendard";
    const ui = value.ui_preset_id ?? "minimal";
    if (modal.kind === "color") {
      return buildComboPreviewContent({
        color_preset_id: modal.id as ShopColorPresetId,
        font_preset_id: "pretendard",
        ui_preset_id: "minimal",
        brand_name: "Color Sample",
        tagline: "이 색상 프리셋만 강조한 예시입니다.",
      });
    }
    if (modal.kind === "font") {
      return buildComboPreviewContent({
        color_preset_id: "navy-blue",
        font_preset_id: modal.id as ShopFontPresetId,
        ui_preset_id: "minimal",
        brand_name: "Font Sample",
        tagline: "이 폰트 프리셋만 강조한 예시입니다.",
      });
    }
    return buildComboPreviewContent({
      color_preset_id: color,
      font_preset_id: font,
      ui_preset_id: modal.id as ShopUiPresetId,
      brand_name: "UI Sample",
      tagline: "이 UI 레이아웃만 강조한 예시입니다.",
    });
  }, [modal, value.color_preset_id, value.font_preset_id, value.ui_preset_id]);

  return (
    <div className="space-y-6">
      <AxisSection
        title="색상"
        hint="Primary·배경 톤"
        options={SHOP_COLOR_PRESETS.map((p) => ({
          id: p.id,
          name: p.name,
          summary: p.summary,
          swatch: p.primary,
        }))}
        selected={value.color_preset_id}
        onSelect={(id) =>
          onChange({ ...value, color_preset_id: id as ShopColorPresetId })
        }
        onPreview={(id) => setModal({ kind: "color", id })}
      />

      <AxisSection
        title="폰트"
        hint="제목·본문 타이포"
        options={SHOP_FONT_PRESETS.map((p) => ({
          id: p.id,
          name: p.name,
          summary: p.summary,
        }))}
        selected={value.font_preset_id}
        onSelect={(id) =>
          onChange({ ...value, font_preset_id: id as ShopFontPresetId })
        }
        onPreview={(id) => setModal({ kind: "font", id })}
      />

      <AxisSection
        title="UI"
        hint="레이아웃·정보 밀도"
        options={SHOP_UI_PRESETS.map((p) => ({
          id: p.id,
          name: p.name,
          summary: p.summary,
        }))}
        selected={value.ui_preset_id}
        onSelect={(id) => onChange({ ...value, ui_preset_id: id as ShopUiPresetId })}
        onPreview={(id) => setModal({ kind: "ui", id })}
      />

      <div className="rounded-xl border border-[#2E425C] bg-[#1A2B42] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#F3F5F8]">조합 미리보기</h3>
          {allSelected && !embedded ? (
            <Link
              href={`/shop/templates/preview?color=${value.color_preset_id}&font=${value.font_preset_id}&ui=${value.ui_preset_id}`}
              className="text-xs font-semibold text-[#356AE6] hover:text-[#2B5AD4]"
            >
              전체 화면 →
            </Link>
          ) : null}
        </div>
        {!allSelected ? (
          <p className="mt-3 text-xs text-slate-500">
            색상 · 폰트 · UI를 모두 선택하면 조합된 회사 홈이 여기에 표시됩니다.
          </p>
        ) : comboContent ? (
          <div className="mt-4 overflow-hidden rounded-xl border border-[#2E425C]">
            <div className="max-h-[480px] overflow-y-auto">
              <ShopSiteView content={comboContent} status="published" compact />
            </div>
          </div>
        ) : null}
      </div>

      <ShopModal
        open={Boolean(modal && modalContent)}
        title={
          modal?.kind === "color"
            ? "색상 예시"
            : modal?.kind === "font"
              ? "폰트 예시"
              : "UI 예시"
        }
        onClose={() => setModal(null)}
        wide
      >
        {modalContent ? (
          <div className="max-h-[70vh] overflow-y-auto">
            <ShopSiteView content={modalContent} status="published" compact />
          </div>
        ) : null}
      </ShopModal>
    </div>
  );
}

function AxisSection({
  title,
  hint,
  options,
  selected,
  onSelect,
  onPreview,
}: {
  title: string;
  hint: string;
  options: { id: string; name: string; summary: string; swatch?: string }[];
  selected: string | null;
  onSelect: (id: string) => void;
  onPreview: (id: string) => void;
}) {
  return (
    <section>
      <div className="mb-3 flex items-baseline gap-2">
        <h3 className="text-sm font-bold text-[#F3F5F8]">{title}</h3>
        <span className="text-xs text-slate-500">{hint}</span>
      </div>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {options.map((opt) => {
          const isOn = selected === opt.id;
          return (
            <li key={opt.id} className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onSelect(opt.id)}
                className={`w-full rounded-xl border p-4 text-left transition-colors ${
                  isOn
                    ? "border-[#356AE6] bg-[#356AE6]/15"
                    : "border-[#2E425C] bg-[#0F1A2A] hover:bg-[#223550]"
                }`}
              >
                <div className="flex items-center gap-2">
                  {opt.swatch ? (
                    <span
                      className="h-4 w-4 shrink-0 rounded-md border border-white/20"
                      style={{ backgroundColor: opt.swatch }}
                    />
                  ) : null}
                  <p className="text-sm font-bold text-[#F3F5F8]">{opt.name}</p>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{opt.summary}</p>
              </button>
              <button
                type="button"
                onClick={() => onPreview(opt.id)}
                className="text-center text-[11px] font-semibold text-slate-400 hover:text-[#356AE6]"
              >
                예시 보기
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
