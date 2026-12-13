/** 광고·분석 쿠키 동의 상태 (브라우저 localStorage) */
export type ConsentValue = "granted" | "denied";

export const CONSENT_STORAGE_KEY = "ss_consent";
export const CONSENT_CHANGE_EVENT = "ss-consent-change";
export const CONSENT_OPEN_EVENT = "ss-open-consent";

export function readConsent(): ConsentValue | null {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function writeConsent(value: ConsentValue): void {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, value);
  } catch {
    /* 저장 불가(사생활 보호 모드 등) — 세션 내 이벤트로만 반영 */
  }
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT, { detail: value }));
}

/**
 * AdSense 는 동의 전에도 비맞춤(non-personalized) 광고로만 요청합니다.
 * head 인라인 스크립트와 동일 로직 (스크립트 로드 전에 플래그를 먼저 세팅해야 함).
 */
export const ADSENSE_NPA_INLINE_SCRIPT = `(function(){try{var c=localStorage.getItem('${CONSENT_STORAGE_KEY}');window.adsbygoogle=window.adsbygoogle||[];window.adsbygoogle.requestNonPersonalizedAds=c==='granted'?0:1;}catch(e){window.adsbygoogle=window.adsbygoogle||[];window.adsbygoogle.requestNonPersonalizedAds=1;}})();`;
