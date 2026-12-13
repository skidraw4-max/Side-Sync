# Side Shop 외부 등록 키트

> 작성일: 2026-12-13 · 대상: shop.sidesync.io
> 원칙: **실제 구현·운영 중인 내용만** 쓴다. 가격·후기·고객 수·소요 기간 등 확정되지 않은 수치는 넣지 않는다.

## 0. 포지셔닝 (먼저 정정)

Side Shop은 "쇼핑몰 전체 제작"이 아니라 **카페24 몰의 회사 홈·소개 페이지를 템플릿 조합으로 제작해 주는 수동 운영 서비스**다.

- 카페24 API 연동/자동 반영 **없음** → 카페24 앱스토어·API 파트너 입점 대상이 아님 (이전 제안 중 해당 부분은 철회).
- 몰 개설은 고객이 직접, 디자인 편집 전용(부운영자) 계정을 만들어 신청서에 남기면 운영팀이 반영.
- 선택 축: 색상 3종 · 폰트 3종 · UI 3종 (조합 미리보기 제공).
- 진행: 카페24 준비 → 제작 신청 → 검토·승인 → 회사 홈 제작(미리보기) → 게시.

타깃: ① 카페24 몰을 막 연 소상공인·1인 사업자 ② 사이드 프로젝트를 서비스/브랜드로 키우는 팀 (Side-Sync 이용자).

## 1. 소개 문구

### 한 줄 (40자 내외)
- 카페24 몰의 회사 홈·소개 페이지를 색·폰트·UI 조합으로 제작합니다.

### 짧은 소개 (100자 내외, 디렉터리·프로필용)
- Side Shop은 카페24 쇼핑몰의 홈·소개 페이지를 템플릿 조합으로 제작해 드리는 서비스입니다. 색상·폰트·UI를 고르고 조합을 미리 본 뒤 신청하면, 운영팀이 전달받은 디자인 편집 계정에 직접 반영합니다.

### 중간 소개 (300자 내외, 커뮤니티·게시글용)
- 카페24 몰은 열었는데 회사 소개·홈 화면 꾸미기가 막막하셨나요? Side Shop에서는 색상 3종 · 폰트 3종 · UI 3종 중 원하는 조합을 고르고 미리보기로 분위기를 확인할 수 있습니다. 신청서와 디자인 편집 전용 계정을 전달해 주시면 운영팀이 검토 후 회사 홈을 제작해 반영합니다. 신청 전 준비 사항은 카페24 가이드에 체크리스트로 정리되어 있습니다.
- 링크: https://shop.sidesync.io

### 긴 소개 (제품 페이지·보도자료용)
1. **무엇인가** — 카페24 몰의 홈·소개 페이지 제작 서비스. 색·폰트·UI 세 축 조합 방식.
2. **어떻게 진행되나** — 카페24 몰·디자인 편집 계정 준비 → 제작 신청 → 운영팀 검토·승인 → 회사 홈 제작 및 미리보기 → 게시.
3. **무엇이 다른가** — 신청 전에 조합 미리보기를 무료로 볼 수 있음. 카페24 API 자동 반영이 아니라 운영팀이 직접 확인하며 반영하는 수동 방식.
4. **안전** — 대표 계정 대신 **디자인 편집 전용 부운영자 계정** 사용을 안내. (비밀번호 열람·폐기 정책은 서비스 내 안내와 동일하게 서술)
5. **운영** — Side-Sync(sidesync.io) 팀 빌딩 플랫폼과 별도로 운영되는 서비스.

### 영문 (해외 디렉터리·Product Hunt용)
- **Tagline:** Company home pages for your Cafe24 store, built from Color, Font and UI choices.
- **Description:** Side Shop creates the home and about pages for Cafe24 stores. Pick a color palette, a font set and a UI style, preview the combination, then apply. Our team reviews your request and applies the design through a dedicated design-editor account you provide. Korean-language service; no automatic Cafe24 API integration.

### 키워드
카페24 홈페이지 제작, 카페24 디자인, 카페24 회사소개 페이지, 쇼핑몰 홈 템플릿, 소상공인 홈페이지, 브랜드 소개 페이지 제작

### 쓰면 안 되는 표현
- "카페24 공식 파트너/연동" · "자동으로 반영" · "n일 내 완성" · "무제한 수정" · "n건 제작 실적/만족도" (근거 데이터 없음)

## 2. 이미지 목록

규격 참고: OG/공유 1200×630, 정사각 프로필 512×512, 스크린샷 1280×800 이상 (다크 UI 그대로, 개인정보·계정 정보 노출 금지).

| # | 용도 | 소스 | 비고 |
|---|---|---|---|
| 1 | 공유 대표 이미지 (OG) | `https://shop.sidesync.io/opengraph-image` | 코드로 자동 생성(영문 + 실제 색상 팔레트). 외부 등록 시 그대로 다운로드해 사용 |
| 2 | 서비스 소개 히어로 | `https://shop.sidesync.io/` 첫 화면 캡처 | "색·폰트·UI를 고르면, 회사 홈이 조합됩니다." 영역 |
| 3 | 조합 미리보기 | `https://shop.sidesync.io/templates` 에서 3축 선택 후 캡처 | 색상·폰트·UI 모두 선택한 상태로 |
| 4 | 조합 비교 3장 | `/templates/preview?color=navy-blue&font=pretendard&ui=minimal` / `ui=brand` / `ui=b2b` | UI 3종 비교 (필요 시 색상·폰트도 변경) |
| 5 | 진행 단계 | `/` 의 "이렇게 진행합니다" 4단계 영역 | 5초 이해용 |
| 6 | 준비 체크리스트 | `/cafe24` 캡처 | 신뢰·사전 안내용 |
| 7 | 선택 축 목록 | `/` 하단 "선택 축" 영역 | 색상 3 · 폰트 3 · UI 3 |
| 8 | 로고/프로필 | 브랜드 로고 마크 (`BrandLogoMark`) 512×512 배경 `#0F1A2A` | 프로필·아이콘 슬롯용 |

### 준비 완료된 파일 (`docs/side-shop/assets/`, 모두 더미 데이터·비로그인 화면)

| 파일 | 대응 번호 | 규격 |
|---|---|---|
| `shop-00-og.png` | 1 공유 대표 이미지 | 1200×630 |
| `shop-01-home.png` | 2 서비스 소개 히어로 | 1280×800 |
| `shop-03-templates.png` | 3 조합 선택 화면 | 1280×800 |
| `shop-04a-preview-minimal.png` | 4 미니멀 UI 조합 (네이비 블루·단정 산세리프) | 1280×800 |
| `shop-04b-preview-brand.png` | 4 브랜드 UI 조합 (슬레이트 쿨·디스플레이) | 1280×800 |
| `shop-04c-preview-b2b.png` | 4 B2B UI 조합 (포레스트·비즈니스) | 1280×800 |
| `shop-06-cafe24-guide.png` | 6 준비 체크리스트 | 1280×800 |

미준비: 5·7번(홈 하단 영역 부분 캡처 — 필요 시 홈 스크린샷을 크롭), 8번 로고(512×512).

촬영 체크: 로그인 필요 화면(`/my`, `/admin`)은 사용 금지, 신청서 입력 화면의 사업자/계정 정보는 더미 값으로.

## 3. 등록 순서와 채널별 메모

1. **검색 등록** — Google Search Console(`shop.sidesync.io` 별도 속성, sitemap `/sitemap.xml`), 네이버 서치어드바이저, Bing Webmaster.
2. **본 사이트 노출** — 메인 하단 Side Shop 카드 + 푸터 링크 (적용 완료).
3. **커뮤니티 소개** — 카페24/스마트스토어 창업 카페: 홍보 규정 확인 후 "조합 미리보기" 중심의 사용 가이드 글. 디스콰이엇·GeekNews Show: Side-Sync 이용자 대상, 중간 소개 문구 사용.
4. **재능 마켓(크몽·탈잉 등)** — 판매 형태가 "수동 제작 서비스"이므로 가능. 패키지·가격은 운영 정책 확정 후 작성.
5. **해외 디렉터리(Product Hunt 등)** — 영문 소개 + 영문 OG 이미지. 한국어 전용 서비스임을 명시.

## 3-1. 검색 등록 현황 (2026-12-13)

| 서비스 | 상태 |
|---|---|
| Google Search Console | `sidesync.io` 도메인 속성에 `https://sidesync.io/sitemap.xml`(22페이지), `https://shop.sidesync.io/sitemap.xml`(4페이지) 제출 완료. shop 홈 색인 생성 요청 완료 |
| 네이버 서치어드바이저 | `https://shop.sidesync.io` 등록·소유확인(HTML 태그) 완료, 사이트맵 제출 완료 |
| Bing Webmaster Tools | `https://shop.sidesync.io/` 추가·소유확인(메타 태그) 완료, 사이트맵 제출 완료. 메인 `sidesync.io`는 미추가(확인 태그는 배포됨) |

소유확인 메타 태그(`naver-site-verification`, `msvalidate.01`)는 `src/app/shop/layout.tsx`, `src/app/layout.tsx`에 있으며 **삭제하면 확인이 풀린다**.

## 4. 등록 전 점검 체크

- [ ] 외부 노출 문구에 확정되지 않은 수치·보증 표현이 없는가
- [ ] `https://shop.sidesync.io/templates` 가 비로그인 상태에서 열리는가
- [ ] 개인정보처리방침·이용약관에 계정 정보 취급(디자인 편집 계정) 안내가 포함되어 있는가
- [ ] Search Console에서 canonical / og:image 확인
