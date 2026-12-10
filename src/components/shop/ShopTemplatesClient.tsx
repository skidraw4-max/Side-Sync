"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShopAxisPicker,
  type ShopAxisSelection,
} from "@/components/shop/ShopAxisPicker";

/** /shop/templates 클라이언트 — 축 선택 + 신청 연결 */
export function ShopTemplatesClient() {
  const [axes, setAxes] = useState<ShopAxisSelection>({
    color_preset_id: null,
    font_preset_id: null,
    ui_preset_id: null,
  });

  const ready =
    axes.color_preset_id && axes.font_preset_id && axes.ui_preset_id;

  return (
    <div className="space-y-6">
      <ShopAxisPicker value={axes} onChange={setAxes} />
      <div className="flex flex-col gap-2.5 sm:flex-row">
        {ready ? (
          <Link
            href={`/shop/apply?color=${axes.color_preset_id}&font=${axes.font_preset_id}&ui=${axes.ui_preset_id}`}
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#356AE6] px-5 text-sm font-semibold text-white hover:bg-[#2B5AD4]"
          >
            이 조합으로 신청
          </Link>
        ) : (
          <p className="text-xs text-slate-500 self-center">
            세 축을 모두 선택하면 신청으로 이어갈 수 있습니다.
          </p>
        )}
        <Link
          href="/shop/cafe24"
          className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#2E425C] bg-[#1A2B42] px-5 text-sm font-semibold text-[#F3F5F8] hover:bg-[#223550]"
        >
          카페24 가이드
        </Link>
      </div>
    </div>
  );
}
