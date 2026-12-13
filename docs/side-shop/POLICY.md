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

## 수정 정책
- 게시 전 미리보기 수정: 보완 요청으로 재접수. 횟수에 포함하지 않는다.
- 게시 후 무료 수정 1회. 고객 요청 중 공개 페이지는 유지한다. 다시 승인하면 수정본은 pending 미리보기에만 두고, 다시 게시할 때 공개 내용으로 옮기며 1회를 소진한다.
- 1회를 넘기면 고객 수정 요청은 막고, 추가 수정은 운영팀 문의로 안내한다. 결제는 연결하지 않는다.

## 몰 반영
- `published`는 Side Shop 공개다. 카페24 반영은 `handoff_status`: `pending` → `applied` → `confirmed`.
- 운영자가 계정 로그인·메인 교체·로고·색 확인 후 “몰 반영 완료”를 누르면 고객에게 확인 메일이 간다.
- 고객 확인 시 저장된 디자인 비밀번호를 삭제한다.

## 디자인 비밀번호
- 목록 API에는 비밀번호를 넣지 않는다. 운영자 “보기”만 복호하고 `shop_credential_access_log`에 남긴다.
- 고객 확인 또는 운영자 “폐기” 후 열람은 거절한다.
- 신청은 디자인 전용 부계정만 받는다.

## 상태 메일
- Resend. `RESEND_API_KEY`, 발신 `SHOP_MAIL_FROM`(기본 `Side Shop <help@aisleshub.com>`), 운영 수신 `SIDE_SHOP_NOTIFY_EMAIL`.
- 접수·보완·반려·미리보기·게시·몰 반영 완료·고객 확인·게시 후 수정 요청.
- 회신 주소는 `help@aisleshub.com`.
- 발송 실패는 `last_mail_error`에만 남기고 상태 변경은 유지한다. 관리 화면에서 마지막 메일을 다시 보낼 수 있다.
