"use client";

import { CONSENT_OPEN_EVENT } from "@/lib/consent";

/** 푸터용: 쿠키 동의 배너를 다시 열어 선택을 바꿀 수 있게 함 */
export default function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}
      className="text-sm text-slate-400 transition-colors hover:text-[#F3F5F8]"
    >
      쿠키 설정
    </button>
  );
}
