"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { GoogleAnalytics } from "@next/third-parties/google";
import {
  CONSENT_CHANGE_EVENT,
  CONSENT_OPEN_EVENT,
  readConsent,
  writeConsent,
  type ConsentValue,
} from "@/lib/consent";

interface ConsentManagerProps {
  gaId?: string;
}

/**
 * 분석(GA) 쿠키는 동의 후에만 로드하고,
 * 광고(AdSense)는 동의 전 비맞춤 광고만 요청합니다 (layout head 인라인 스크립트 참고).
 */
export default function ConsentManager({ gaId }: ConsentManagerProps) {
  const [consent, setConsent] = useState<ConsentValue | null>(null);
  const [ready, setReady] = useState(false);
  const [bannerOpen, setBannerOpen] = useState(false);

  useEffect(() => {
    const current = readConsent();
    setConsent(current);
    setBannerOpen(current === null);
    setReady(true);

    const onChange = (e: Event) => {
      const value = (e as CustomEvent<ConsentValue>).detail;
      setConsent(value);
      setBannerOpen(false);
      if (window.adsbygoogle) {
        (window.adsbygoogle as unknown as { requestNonPersonalizedAds?: number }).requestNonPersonalizedAds =
          value === "granted" ? 0 : 1;
      }
    };
    const onOpen = () => setBannerOpen(true);

    window.addEventListener(CONSENT_CHANGE_EVENT, onChange);
    window.addEventListener(CONSENT_OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener(CONSENT_CHANGE_EVENT, onChange);
      window.removeEventListener(CONSENT_OPEN_EVENT, onOpen);
    };
  }, []);

  return (
    <>
      {ready && consent === "granted" && gaId ? <GoogleAnalytics gaId={gaId} /> : null}

      {bannerOpen && (
        <div
          role="dialog"
          aria-label="쿠키 사용 동의"
          className="fixed inset-x-3 bottom-20 z-[60] mx-auto max-w-xl rounded-xl border border-[#2E425C] bg-[#1A2B42] p-4 text-[#F3F5F8] shadow-lg md:bottom-4 md:left-4 md:right-auto"
        >
          <p className="text-sm font-semibold">쿠키 사용 안내</p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            서비스 개선을 위한 방문 통계(Google Analytics)와 맞춤 광고(Google AdSense)에 쿠키를 사용합니다.
            동의하지 않아도 서비스는 그대로 이용할 수 있으며, 이 경우 방문 통계는 수집하지 않고 광고는
            비맞춤으로만 표시됩니다. 자세한 내용은{" "}
            <Link href="/privacy#privacy-adsense" className="text-[#356AE6] underline underline-offset-2">
              개인정보 처리방침
            </Link>
            을 확인하세요.
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => writeConsent("granted")}
              className="min-h-10 flex-1 rounded-xl bg-[#356AE6] px-4 text-sm font-semibold text-white hover:bg-[#2B5AD4]"
            >
              동의
            </button>
            <button
              type="button"
              onClick={() => writeConsent("denied")}
              className="min-h-10 flex-1 rounded-xl border border-[#2E425C] px-4 text-sm font-semibold text-[#F3F5F8] hover:bg-[#223550]"
            >
              거부
            </button>
          </div>
        </div>
      )}
    </>
  );
}
