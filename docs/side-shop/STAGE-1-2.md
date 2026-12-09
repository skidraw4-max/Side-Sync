# Side Shop — 1·2단계

## 1단계: 카페24 개설 가이드
- 경로: `/shop/cafe24` (서브도메인 `shop.sidesync.io/cafe24`)
- 체크리스트만 제공. 카페24 개설 대행 아님.

## 2단계: 제작 신청
- 경로: `/shop/apply`
- 로그인 사용자 → `shop_applications` insert (`status = submitted`)
- 미로그인 → `/login?redirectTo=/shop/apply`
- 로고·히어로 업로드·관리자 승인은 이후 단계
