/**
 * 운영사(아일 스튜디오) 사업자·연락 정보
 * Footer / About / 약관 문의처에서 동일 소스를 참조한다.
 */

const BUSINESS_REGISTRATION_DIGITS = "2385201108";
const EMAIL = "skidraw4@gmail.com";

export const COMPANY = {
  /** 서비스 표시명 */
  serviceName: "Side-Sync",
  /** 상호명 */
  tradeName: "아일 스튜디오",
  tradeNameEn: "Aisle Studio",
  /** 대표자 */
  ceo: "함종두",
  /** 사업자등록번호 (표시용) */
  businessRegistrationNumber: "238-52-01108",
  /** 사업자등록번호 (확인 링크용, 하이픈 제거) */
  businessRegistrationNumberDigits: BUSINESS_REGISTRATION_DIGITS,
  /** 통신판매업 신고번호 */
  mailOrderRegistrationNumber: "제2026-충남공주-0146호",
  /** 사업장 주소 */
  address: "충청남도 공주시 신금2길 47-1",
  /** 고객·운영 이메일 */
  email: EMAIL,
  emailMailto: `mailto:${EMAIL}`,
  /** 공정거래위원회 사업자정보 확인 */
  businessInfoUrl: `https://www.ftc.go.kr.kr/bizCommPop.do?wrkr_no=${BUSINESS_REGISTRATION_DIGITS}`,
  /** 푸터·About 한 줄 소개 */
  tagline:
    "Side-Sync는 아일 스튜디오(Aisle Studio)가 운영하는 사이드 프로젝트 수주·팀 빌딩·협업 플랫폼입니다.",
  /** About 운영사 소개 본문 */
  operatorIntro:
    "아일 스튜디오(Aisle Studio)는 AI·웹 서비스를 기획·개발하는 1인 스튜디오입니다. Side-Sync와 AIsle Hub 등 서비스를 같은 운영 주체가 제공합니다.",
  copyrightYear: 2026,
} as const;
