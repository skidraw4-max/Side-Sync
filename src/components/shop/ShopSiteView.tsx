import type { ShopSiteContent } from "@/lib/side-shop/site-content";

interface ShopSiteViewProps {
  content: ShopSiteContent;
  status: "preview" | "published" | "archived";
}

function resolveTone(templateId: string, tone: string | null): "minimal" | "brand" | "b2b" {
  if (templateId === "b2b-intro" || tone === "b2b") return "b2b";
  if (templateId === "brand-story" || tone === "brand") return "brand";
  return "minimal";
}

/** 회사 홈페이지 템플릿 렌더러 (미니멀 / 브랜드 / B2B) */
export function ShopSiteView({ content, status }: ShopSiteViewProps) {
  const accent = content.primary_color || "#356AE6";
  const shopUrl = content.cta_shop_url || content.cafe24_store_url;
  const variant = resolveTone(content.template_id, content.tone);
  const heroes = content.hero_image_urls ?? [];

  return (
    <div className="min-h-screen bg-[#0F1A2A] text-[#F3F5F8]">
      {status === "preview" ? (
        <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-center text-xs font-semibold text-amber-100">
          미리보기 — 아직 공개되지 않은 회사 홈페이지입니다
        </div>
      ) : null}

      {variant === "minimal" ? (
        <MinimalCompanyHome content={content} accent={accent} shopUrl={shopUrl} heroes={heroes} />
      ) : null}
      {variant === "brand" ? (
        <BrandCompanyHome content={content} accent={accent} shopUrl={shopUrl} heroes={heroes} />
      ) : null}
      {variant === "b2b" ? (
        <B2bCompanyHome content={content} accent={accent} shopUrl={shopUrl} heroes={heroes} />
      ) : null}

      <BusinessFooter content={content} />
    </div>
  );
}

function CtaRow({
  shopUrl,
  inquiry,
  email,
  accent,
  align = "center",
}: {
  shopUrl: string | null | undefined;
  inquiry: string | null | undefined;
  email: string;
  accent: string;
  align?: "center" | "left";
}) {
  return (
    <div
      className={`mt-6 flex flex-col gap-2.5 sm:flex-row ${
        align === "center" ? "justify-center" : ""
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
      {inquiry ? (
        <a
          href={`mailto:${email}`}
          className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#2E425C] bg-[#1A2B42] px-5 text-sm font-semibold text-[#F3F5F8] hover:bg-[#223550]"
        >
          {inquiry}
        </a>
      ) : email ? (
        <a
          href={`mailto:${email}`}
          className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#2E425C] bg-[#1A2B42] px-5 text-sm font-semibold text-[#F3F5F8] hover:bg-[#223550]"
        >
          문의하기
        </a>
      ) : null}
    </div>
  );
}

function Highlights({ items, accent }: { items: string[]; accent: string }) {
  if (items.length === 0) return null;
  return (
    <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
      {items.map((h) => (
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
  );
}

/** 미니멀: 타이포·여백 중심 */
function MinimalCompanyHome({
  content,
  accent,
  shopUrl,
  heroes,
}: {
  content: ShopSiteContent;
  accent: string;
  shopUrl: string | null | undefined;
  heroes: string[];
}) {
  return (
    <>
      <header className="border-b border-[#2E425C] px-4 py-14 md:px-6 md:py-20 lg:px-8">
        <div className="mx-auto max-w-[800px] text-center">
          {content.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={content.logo_url}
              alt=""
              className="mx-auto mb-5 h-12 w-12 rounded-xl border border-[#2E425C] object-contain"
            />
          ) : null}
          <p className="text-xs font-bold tracking-[0.16em] uppercase" style={{ color: accent }}>
            COMPANY
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {content.brand_name}
          </h1>
          {content.tagline ? (
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-400">
              {content.tagline}
            </p>
          ) : null}
          <CtaRow
            shopUrl={shopUrl}
            inquiry={content.cta_inquiry}
            email={content.business.contact_email}
            accent={accent}
          />
        </div>
      </header>

      {heroes[0] ? (
        <div className="px-4 pt-8 md:px-6 lg:px-8">
          <div className="mx-auto max-w-[800px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroes[0]}
              alt=""
              className="w-full rounded-xl border border-[#2E425C] object-cover"
              style={{ maxHeight: 280 }}
            />
          </div>
        </div>
      ) : null}

      <section className="px-4 py-10 md:px-6 lg:px-8" id="about">
        <div className="mx-auto max-w-[800px]">
          <h2 className="text-lg font-bold text-[#F3F5F8]">소개</h2>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
            {content.about_body || "소개 문구가 아직 없습니다."}
          </p>
          <Highlights items={content.highlights} accent={accent} />
        </div>
      </section>
    </>
  );
}

/** 브랜드: 히어로 비주얼 + 스토리 */
function BrandCompanyHome({
  content,
  accent,
  shopUrl,
  heroes,
}: {
  content: ShopSiteContent;
  accent: string;
  shopUrl: string | null | undefined;
  heroes: string[];
}) {
  return (
    <>
      <header
        className="relative overflow-hidden px-4 py-16 md:px-6 md:py-24 lg:px-8"
        style={{
          background: heroes[0]
            ? undefined
            : `linear-gradient(160deg, #14263D 0%, ${accent}33 50%, #0F1A2A 100%)`,
        }}
      >
        {heroes[0] ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroes[0]}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0F1A2A]/40 via-[#0F1A2A]/70 to-[#0F1A2A]" />
          </>
        ) : null}
        <div className="relative mx-auto max-w-[960px] text-center">
          {content.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={content.logo_url}
              alt=""
              className="mx-auto mb-5 h-14 w-14 rounded-xl border border-white/20 bg-[#1A2B42]/80 object-contain"
            />
          ) : null}
          <p className="text-xs font-bold tracking-[0.18em] uppercase text-white/80">
            BRAND STORY
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {content.brand_name}
          </h1>
          {content.tagline ? (
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-200">
              {content.tagline}
            </p>
          ) : null}
          <CtaRow
            shopUrl={shopUrl}
            inquiry={content.cta_inquiry}
            email={content.business.contact_email}
            accent={accent}
          />
        </div>
      </header>

      <section className="px-4 py-12 md:px-6 lg:px-8" id="about">
        <div className="mx-auto max-w-[960px]">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-5">
            <div className="md:col-span-2">
              <h2 className="text-xl font-bold text-[#F3F5F8]">Our Story</h2>
              <p className="mt-2 text-sm text-slate-500">브랜드가 전하는 이야기</p>
            </div>
            <div className="md:col-span-3">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
                {content.about_body || "소개 문구가 아직 없습니다."}
              </p>
              <Highlights items={content.highlights} accent={accent} />
            </div>
          </div>
          {heroes.length > 1 ? (
            <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3">
              {heroes.slice(1, 4).map((url) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={url}
                  src={url}
                  alt=""
                  className="h-36 w-full rounded-xl border border-[#2E425C] object-cover"
                />
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}

/** B2B: 신뢰·연락·사업자 우선 */
function B2bCompanyHome({
  content,
  accent,
  shopUrl,
  heroes,
}: {
  content: ShopSiteContent;
  accent: string;
  shopUrl: string | null | undefined;
  heroes: string[];
}) {
  return (
    <>
      <header className="border-b border-[#2E425C] bg-[#14263D] px-4 py-12 md:px-6 md:py-16 lg:px-8">
        <div className="mx-auto flex max-w-[960px] flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <div className="flex items-center gap-3">
              {content.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={content.logo_url}
                  alt=""
                  className="h-12 w-12 rounded-xl border border-[#2E425C] bg-[#1A2B42] object-contain"
                />
              ) : null}
              <p className="text-xs font-bold tracking-[0.14em] uppercase" style={{ color: accent }}>
                BUSINESS INTRO
              </p>
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {content.brand_name}
            </h1>
            {content.tagline ? (
              <p className="mt-3 text-sm leading-relaxed text-slate-300">{content.tagline}</p>
            ) : null}
            <CtaRow
              shopUrl={shopUrl}
              inquiry={content.cta_inquiry || "비즈니스 문의"}
              email={content.business.contact_email}
              accent={accent}
              align="left"
            />
          </div>
          {heroes[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={heroes[0]}
              alt=""
              className="w-full max-w-md rounded-xl border border-[#2E425C] object-cover md:w-2/5"
              style={{ maxHeight: 240 }}
            />
          ) : (
            <div className="w-full max-w-md rounded-xl border border-[#2E425C] bg-[#1A2B42] p-5 text-sm text-slate-400 md:w-2/5">
              <p className="font-semibold text-[#F3F5F8]">연락처</p>
              <p className="mt-2">{content.business.contact_phone || "—"}</p>
              <p className="mt-1">{content.business.contact_email || "—"}</p>
              <p className="mt-1 text-xs">{content.business.business_address || ""}</p>
            </div>
          )}
        </div>
      </header>

      <section className="px-4 py-10 md:px-6 lg:px-8" id="about">
        <div className="mx-auto max-w-[960px]">
          <h2 className="text-xl font-bold text-[#F3F5F8]">회사 소개</h2>
          <p className="mt-3 max-w-3xl whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
            {content.about_body || "소개 문구가 아직 없습니다."}
          </p>
          <Highlights items={content.highlights} accent={accent} />
        </div>
      </section>
    </>
  );
}

function BusinessFooter({ content }: { content: ShopSiteContent }) {
  return (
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
