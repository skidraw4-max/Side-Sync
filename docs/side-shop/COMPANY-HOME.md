# Side Shop — 회사 홈 + 수동 Cafe24

## 범위
- **접수:** 회사/브랜드 정보 + Cafe24 몰 URL + **디자인 편집 계정 ID/PW**
- **제작:** Side Shop 호스트에 회사 홈페이지 템플릿 미리보기·게시
- **Cafe24:** API 연동 없음. 운영자가 전달받은 계정으로 admin에서 직접 디자인 수정

## 템플릿 (id 유지)
| id | 이름 |
|----|------|
| `minimal-store` | 미니멀 회사 홈 |
| `brand-story` | 브랜드 회사 홈 |
| `b2b-intro` | B2B 회사 홈 |

## 민감정보
- `cafe24_design_login_password` — 서버에서 `SIDE_SHOP_CREDENTIALS_SECRET` 있으면 AES 밀봉
- 운영 `/shop/admin` 에서만 복호·표시
- 신청자 목록 API에는 비밀번호 미포함
