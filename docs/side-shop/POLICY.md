# Side Shop 정책·입력 요약 (0단계)

## 포지션
- 카페24 **개설 대행이 아님**. 고객이 몰을 연 뒤 **홈·소개 페이지 제작**을 신청.
- 도메인: `shop.sidesync.io` (메인 `sidesync.io` 팀 빌딩과 분리).

## 신청 상태
`draft` → `submitted` → `in_review` → `needs_revision` | `rejected` | `approved` → `generating` → `preview_ready` → `published`  
실패: `generation_failed`

## 필수 입력 (2단계 폼)
### 카페24·사업자
쇼핑몰 URL, 상호, 대표자, 사업자등록번호, 통신판매업 신고번호(또는 신청 중), 주소, 고객센터 연락처, 업종

### 브랜드·디자인
브랜드명, 한 줄 소개, 상세 소개, 로고, 히어로 이미지, Primary 컬러, 톤, 템플릿 ID

### 동의
콘텐츠·이미지 책임, 개인정보 처리 동의

## 권장 입력
대표 상품 3~6, 강점 3, FAQ, SNS, CTA(카페24/문의)

## 템플릿 (1차)
| ID | 이름 |
|----|------|
| `minimal-store` | 미니멀 스토어 |
| `brand-story` | 브랜드 스토리 |
| `b2b-intro` | B2B 소개 |

## 권한
- 고객: 본인 `shop_applications`만 CRUD(draft/submitted 범위)
- 운영: `app_metadata.role = side_shop_admin` 또는 허용 이메일 — 승인·반려·게시 (`/shop/admin`)
- 생성 사이트: `published`는 anon 공개, `preview`는 소유자·운영·`preview_token`

## 수정 정책 (초안)
- 게시 전 미리보기 수정: 보완 요청으로 재접수
- 게시 후: 패키지별 수정 횟수 (요금·횟수는 미정, 2단계 전 확정)
