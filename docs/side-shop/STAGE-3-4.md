# Side Shop — 3·4단계

## 3단계: 운영 승인
- 경로: `/shop/admin` (비공개, noindex)
- 권한: `app_metadata.role = side_shop_admin` 또는 허용 이메일(`skidraw4@gmail.com` / `SIDE_SHOP_ADMIN_EMAILS`)
- API: `GET/PATCH /api/shop/applications`, `GET/PATCH /api/shop/applications/[id]`
- 액션: 검토중 · 승인 · 보완요청 · 반려 · 게시

## 4단계(최소): 템플릿 미리보기 생성
- 승인(`approve`) 시 `shop_sites`에 content JSON + `preview` 상태 생성
- 미리보기: `/shop/s/[slug]?token=…` (소유자·운영자·토큰)
- 게시 후: `/shop/s/[slug]` 공개 (`status=published`)

## 이후
- 신청자 마이페이지·업로드·Cafe24 OAuth → `STAGE-5-6.md`
- Cafe24 테마/페이지 배포 API는 별도
