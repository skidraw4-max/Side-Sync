# Side Shop — 0단계 기반 준비

## 목표
`shop.sidesync.io` 자리 확보, 소개/신청 안내 UI, 데이터·정책·템플릿 카탈로그 정의.

## 포함
- [x] `/shop` 소개 랜딩, `/shop/apply` 신청 안내
- [x] 서브도메인 → `/shop` rewrite (`middleware`)
- [x] 상수·템플릿 카탈로그 (`src/lib/side-shop/constants.ts`)
- [x] DB 마이그레이션 초안 (`supabase/migrations/..._side_shop_foundation.sql`)
- [x] 정책·필드 요약 (`docs/side-shop/POLICY.md`)
- [x] Vercel 프로젝트 `side-sync`에 `shop.sidesync.io` 도메인 추가
- [x] DNS: GoDaddy `shop` CNAME → `7d42cf9503bfc0d3.vercel-dns-017.com.` + SSL 발급
- [ ] 마이그레이션 원격 적용 (0단계 확인 후)
- [ ] 프로덕션 배포 후 `/shop` · `shop.sidesync.io` 접속 확인 (0단계 코드 미배포 시 404 가능)

## 완료 확인
1. `https://sidesync.io/shop` (또는 로컬 `/shop`) 소개 페이지 표시
2. `/shop/apply` 체크리스트 표시
3. (도메인 연결 후) `https://shop.sidesync.io` → 동일 소개
4. 정책·스키마 문서 리뷰 OK → **1단계(카페24 고객 가이드)** 로 진행

## 의도적으로 안 함 (이후 단계)
- 신청 폼·파일 업로드 (2)
- 운영 승인 UI (3)
- 템플릿 렌더·미리보기 생성 (4)
- 카페24 API 연동 (6)
