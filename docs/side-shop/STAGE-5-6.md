# Side Shop — 마이페이지 · 업로드 · Cafe24 API

## 신청자 마이페이지
- `/shop/my` — 내 신청 상태, 미리보기, 보완 시 수정·재접수
- API: `GET /api/shop/my/applications`

## 로고·히어로 업로드
- Storage 버킷 `shop-assets` (public, 5MB, 소유자 폴더 `{user_id}/`)
- 신청 폼에서 업로드 → `logo_path` / `hero_image_paths`
- 미리보기 템플릿에 로고·히어로 반영

## Cafe24 API 기반
- 테이블 `shop_cafe24_connections` (service role only)
- `POST /api/shop/cafe24/connect` → OAuth 인가 URL
- `GET /api/shop/cafe24/callback` → 토큰·상점 스냅샷 저장
- `GET /api/shop/cafe24/status` → 연결 목록(토큰 제외)

### 환경 변수 (Vercel)
- `CAFE24_CLIENT_ID`
- `CAFE24_CLIENT_SECRET`
- `CAFE24_REDIRECT_URI` (기본 `https://sidesync.io/api/shop/cafe24/callback`)

Cafe24 개발자센터에 Redirect URI를 동일하게 등록해야 연결이 됩니다. 테마/페이지 배포 API는 이후 단계입니다.
