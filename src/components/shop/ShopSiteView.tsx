import type { ShopSiteContent } from "@/lib/side-shop/site-content";

interface ShopSiteViewProps {
  content: ShopSiteContent;
  status: "preview" | "published" | "archived";
}

/** 템플릿별 홈·소개 미리보기/게시 화면 */
export function ShopSiteView({ content, status }: ShopSiteViewProps) {
  const accent = content.primary_color || "#356AE6";
  const shopUrl = content.cta_shop_url || content.cafe24_store_url;
  const isMinimal = content.template_id === "minimal-store";
  const isB2b = content.template_id === "b2b-intro";

  return (
    <div className="bg-[#0F1A2A] text-[#F3F5F8]">
      {status === "preview" ? (
        <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-center text-xs font-semibold text-amber-100">
          미리보기 — 아직 공개되지 않은 페이지입니다
        </div>
      ) : null}

      <header
        className={`px-4 py-12 md:px-6 md:py-16 lg:px-8 ${
          isMinimal ? "border-b border-[#2E425C]" : ""
        }`}
        style={
          isB2b
            ? undefined
            : {
                background: `linear-gradient(160deg, #14263D 0%, ${accent}22 55%, #0F1A2A 100%)`,
              }
        }
      >
        <div className={`mx-auto max-w-[960px] ${isB2b ? "text-left" : "text-center"}`}>
          {content.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={content.logo_url}
              alt=""
              className={`mb-4 h-14 w-14 rounded-xl border border-[#2E425C] bg-[#1A2B42] object-contain ${
                isB2b ? "" : "mx-auto"
              }`}
            />
          ) : null}
          <p
            className="text-xs font-bold tracking-[0.14em] uppercase"
            style={{ color: accent }}
          >
            {isB2b ? "COMPANY INTRO" : "HOME"}
          </p>
          <h1
            className={`mt-3 font-bold tracking-tight text-white ${
              isMinimal ? "text-3xl sm:text-4xl" : "text-3xl sm:text-5xl"
            }`}
          >
            {content.brand_name}
          </h1>
          {content.hero_image_urls?.[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={content.hero_image_urls[0]}
              alt=""
              className={`mt-6 w-full max-w-3xl rounded-xl border border-[#2E425C] object-cover ${
                isB2b ? "" : "mx-auto"
              }`}
              style={{ maxHeight: 320 }}
            />
          ) : null}
          {content.tagline ? (
            <p
              className={`mt-3 max-w-2xl text-base leading-relaxed text-slate-300 ${
                isB2b ? "" : "mx-auto"
              }`}
            >
              {content.tagline}
            </p>
          ) : null}
          <div
            className={`mt-6 flex flex-col gap-2.5 sm:flex-row ${
              isB2b ? "" : "justify-center"
            }`}
          >
            {shopUrl ? (
              <a
                href={shopUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center justify-center rounded-xl px-5 text-sm font-semibold text-white"
                style={{ backgroundColor: accent }}
              >
                쇼핑몰 바로가기
              </a>
            ) : null}
            {content.cta_inquiry ? (
              <a
                href={`mailto:${content.business.contact_email}`}
                className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#2E425C] bg-[#1A2B42] px-5 text-sm font-semibold text-[#F3F5F8] hover:bg-[#223550]"
              >
                {content.cta_inquiry}
              </a>
            ) : null}
          </div>
        </div>
      </header>

      <section className="px-4 py-10 md:px-6 lg:px-8" id="about">
        <div className="mx-auto max-w-[960px]">
          <h2 className="text-xl font-bold text-[#F3F5F8]">소개</h2>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
            {content.about_body || "소개 문구가 아직 없습니다."}
          </p>

          {content.highlights.length > 0 ? (
            <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {content.highlights.map((h) => (
                <li
                  key={h}
                  className="rounded-xl border border-[#2E425C] bg-[#1A2B42] px-4 py-3 text-sm text-slate-200"
                >
                  <span className="mr-2 font-bold" style={{ color: accent }}>
                    ·
                  </span>
                  {h}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>

      <section className="border-t border-[#2E425C] px-4 py-10 md:px-6 lg:px-8">
        <div className="mx-auto max-w-[960px]">
          <h2 className="text-xl font-bold text-[#F3F5F8]">사업자 정보</h2>
          <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <Info label="상호" value={content.business.business_name} />
            <Info label="대표자" value={content.business.ceo_name} />
            <Info
              label="사업자등록번호"
              value={content.business.business_registration_number}
            />
            <Info
              label="통신판매업 신고"
              value={content.business.mail_order_number || "신청·확인 중"}
            />
            <Info label="주소" value={content.business.business_address} />
            <Info label="고객센터" value={content.business.contact_phone} />
            <Info label="이메일" value={content.business.contact_email} />
          </dl>
        </div>
      </section>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="rounded-xl border border-[#2E425C] bg-[#1A2B42] px-4 py-3">
      <dt className="text-xs font-semibold text-slate-500">{label}</dt>
      <dd className="mt-1 text-slate-200">{value}</dd>
    </div>
  );
}
