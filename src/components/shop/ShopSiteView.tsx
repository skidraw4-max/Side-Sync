import type { CSSProperties } from "react";
import type { ShopSiteContent } from "@/lib/side-shop/site-content";
import {
  getColorPreset,
  getFontPreset,
  getUiPreset,
  uiFromLegacyTemplateId,
} from "@/lib/side-shop/presets";

interface ShopSiteViewProps {
  content: ShopSiteContent;
  status: "preview" | "published" | "archived";
  /** 모달·임베드용: 전체 화면 높이 강제 해제 */
  compact?: boolean;
}

/** 회사 홈 — 색·폰트·UI 축 조합 렌더러 */
export function ShopSiteView({ content, status, compact = false }: ShopSiteViewProps) {
  const color = getColorPreset(content.color_preset_id);
  const font = getFontPreset(content.font_preset_id);
  const ui = getUiPreset(
    content.ui_preset_id ?? uiFromLegacyTemplateId(content.template_id)
  );
  const accent = content.primary_color || color.primary;
  const shopUrl = content.cta_shop_url || content.cafe24_store_url;
  const heroes = content.hero_image_urls ?? [];
  const variant = ui.id;

  const themeStyle = {
    "--shop-bg": color.bg,
    "--shop-surface": color.surface,
    "--shop-text": color.text,
    "--shop-muted": color.muted,
    "--shop-border": color.border,
    "--shop-primary": accent,
    backgroundColor: color.bg,
    color: color.text,
    fontFamily: font.body,
  } as CSSProperties;

  const headingStyle = {
    fontFamily: font.heading,
    fontWeight: font.headingWeight,
    letterSpacing: font.tracking,
  } as CSSProperties;

  return (
    <div
      className={compact ? "text-[var(--shop-text)]" : "min-h-screen text-[var(--shop-text)]"}
      style={themeStyle}
    >
      {status === "preview" ? (
        <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-center text-xs font-semibold text-amber-100">
          미리보기 — 아직 공개되지 않은 회사 홈페이지입니다
        </div>
      ) : null}

      {variant === "minimal" ? (
        <MinimalCompanyHome
          content={content}
          accent={accent}
          shopUrl={shopUrl}
          heroes={heroes}
          headingStyle={headingStyle}
          theme={color}
        />
      ) : null}
      {variant === "brand" ? (
        <BrandCompanyHome
          content={content}
          accent={accent}
          shopUrl={shopUrl}
          heroes={heroes}
          headingStyle={headingStyle}
          theme={color}
        />
      ) : null}
      {variant === "b2b" ? (
        <B2bCompanyHome
          content={content}
          accent={accent}
          shopUrl={shopUrl}
          heroes={heroes}
          headingStyle={headingStyle}
          theme={color}
        />
      ) : null}

      <BusinessFooter content={content} theme={color} />
    </div>
  );
}

type ThemeColors = ReturnType<typeof getColorPreset>;

function CtaRow({
  shopUrl,
  inquiry,
  email,
  accent,
  theme,
  align = "center",
}: {
  shopUrl: string | null | undefined;
  inquiry: string | null | undefined;
  email: string;
  accent: string;
  theme: ThemeColors;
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
      {inquiry || email ? (
        <a
          href={`mailto:${email}`}
          className="inline-flex min-h-10 items-center justify-center rounded-xl border px-5 text-sm font-semibold"
          style={{
            borderColor: theme.border,
            backgroundColor: theme.surface,
            color: theme.text,
          }}
        >
          {inquiry || "문의하기"}
        </a>
      ) : null}
    </div>
  );
}

function Highlights({
  items,
  accent,
  theme,
}: {
  items: string[];
  accent: string;
  theme: ThemeColors;
}) {
  if (items.length === 0) return null;
  return (
    <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
      {items.map((h) => (
        <li
          key={h}
          className="rounded-xl border px-4 py-3 text-sm"
          style={{
            borderColor: theme.border,
            backgroundColor: theme.surface,
            color: theme.text,
          }}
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
  headingStyle,
  theme,
}: {
  content: ShopSiteContent;
  accent: string;
  shopUrl: string | null | undefined;
  heroes: string[];
  headingStyle: CSSProperties;
  theme: ThemeColors;
}) {
  return (
    <>
      <header
        className="border-b px-4 py-14 md:px-6 md:py-20 lg:px-8"
        style={{ borderColor: theme.border }}
      >
        <div className="mx-auto max-w-[800px] text-center">
          {content.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={content.logo_url}
              alt=""
              className="mx-auto mb-5 h-12 w-12 rounded-xl border object-contain"
              style={{ borderColor: theme.border }}
            />
          ) : null}
          <p className="text-xs font-bold tracking-[0.16em] uppercase" style={{ color: accent }}>
            COMPANY
          </p>
          <h1
            className="mt-3 text-3xl tracking-tight sm:text-4xl"
            style={{ ...headingStyle, color: theme.text }}
          >
            {content.brand_name}
          </h1>
          {content.tagline ? (
            <p
              className="mx-auto mt-3 max-w-xl text-sm leading-relaxed"
              style={{ color: theme.muted }}
            >
              {content.tagline}
            </p>
          ) : null}
          <CtaRow
            shopUrl={shopUrl}
            inquiry={content.cta_inquiry}
            email={content.business.contact_email}
            accent={accent}
            theme={theme}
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
              className="w-full rounded-xl border object-cover"
              style={{ maxHeight: 280, borderColor: theme.border }}
            />
          </div>
        </div>
      ) : null}

      <section className="px-4 py-10 md:px-6 lg:px-8" id="about">
        <div className="mx-auto max-w-[800px]">
          <h2 className="text-lg" style={{ ...headingStyle, color: theme.text }}>
            소개
          </h2>
          <p
            className="mt-3 whitespace-pre-wrap text-sm leading-relaxed"
            style={{ color: theme.muted }}
          >
            {content.about_body || "소개 문구가 아직 없습니다."}
          </p>
          <Highlights items={content.highlights} accent={accent} theme={theme} />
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
  headingStyle,
  theme,
}: {
  content: ShopSiteContent;
  accent: string;
  shopUrl: string | null | undefined;
  heroes: string[];
  headingStyle: CSSProperties;
  theme: ThemeColors;
}) {
  return (
    <>
      <header
        className="relative overflow-hidden px-4 py-16 md:px-6 md:py-24 lg:px-8"
        style={{
          background: heroes[0]
            ? undefined
            : `linear-gradient(160deg, ${theme.surface} 0%, ${accent}33 50%, ${theme.bg} 100%)`,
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
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(to bottom, ${theme.bg}66, ${theme.bg}b3, ${theme.bg})`,
              }}
            />
          </>
        ) : null}
        <div className="relative mx-auto max-w-[960px] text-center">
          {content.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={content.logo_url}
              alt=""
              className="mx-auto mb-5 h-14 w-14 rounded-xl border border-white/20 object-contain"
              style={{ backgroundColor: `${theme.surface}cc` }}
            />
          ) : null}
          <p className="text-xs font-bold tracking-[0.18em] uppercase text-white/80">
            BRAND STORY
          </p>
          <h1
            className="mt-3 text-3xl tracking-tight text-white sm:text-5xl"
            style={headingStyle}
          >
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
            theme={theme}
          />
        </div>
      </header>

      <section className="px-4 py-12 md:px-6 lg:px-8" id="about">
        <div className="mx-auto max-w-[960px]">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-5">
            <div className="md:col-span-2">
              <h2 className="text-xl" style={{ ...headingStyle, color: theme.text }}>
                Our Story
              </h2>
              <p className="mt-2 text-sm" style={{ color: theme.muted }}>
                브랜드가 전하는 이야기
              </p>
            </div>
            <div className="md:col-span-3">
              <p
                className="whitespace-pre-wrap text-sm leading-relaxed"
                style={{ color: theme.muted }}
              >
                {content.about_body || "소개 문구가 아직 없습니다."}
              </p>
              <Highlights items={content.highlights} accent={accent} theme={theme} />
            </div>
          </div>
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
  headingStyle,
  theme,
}: {
  content: ShopSiteContent;
  accent: string;
  shopUrl: string | null | undefined;
  heroes: string[];
  headingStyle: CSSProperties;
  theme: ThemeColors;
}) {
  return (
    <>
      <header
        className="border-b px-4 py-12 md:px-6 md:py-16 lg:px-8"
        style={{ borderColor: theme.border, backgroundColor: theme.surface }}
      >
        <div className="mx-auto flex max-w-[960px] flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <div className="flex items-center gap-3">
              {content.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={content.logo_url}
                  alt=""
                  className="h-12 w-12 rounded-xl border object-contain"
                  style={{ borderColor: theme.border, backgroundColor: theme.bg }}
                />
              ) : null}
              <p className="text-xs font-bold tracking-[0.14em] uppercase" style={{ color: accent }}>
                BUSINESS INTRO
              </p>
            </div>
            <h1
              className="mt-3 text-3xl tracking-tight sm:text-4xl"
              style={{ ...headingStyle, color: theme.text }}
            >
              {content.brand_name}
            </h1>
            {content.tagline ? (
              <p className="mt-3 text-sm leading-relaxed" style={{ color: theme.muted }}>
                {content.tagline}
              </p>
            ) : null}
            <CtaRow
              shopUrl={shopUrl}
              inquiry={content.cta_inquiry || "비즈니스 문의"}
              email={content.business.contact_email}
              accent={accent}
              theme={theme}
              align="left"
            />
          </div>
          {heroes[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={heroes[0]}
              alt=""
              className="w-full max-w-md rounded-xl border object-cover md:w-2/5"
              style={{ maxHeight: 240, borderColor: theme.border }}
            />
          ) : (
            <div
              className="w-full max-w-md rounded-xl border p-5 text-sm md:w-2/5"
              style={{
                borderColor: theme.border,
                backgroundColor: theme.bg,
                color: theme.muted,
              }}
            >
              <p className="font-semibold" style={{ color: theme.text }}>
                연락처
              </p>
              <p className="mt-2">{content.business.contact_phone || "—"}</p>
              <p className="mt-1">{content.business.contact_email || "—"}</p>
              <p className="mt-1 text-xs">{content.business.business_address || ""}</p>
            </div>
          )}
        </div>
      </header>

      <section className="px-4 py-10 md:px-6 lg:px-8" id="about">
        <div className="mx-auto max-w-[960px]">
          <h2 className="text-xl" style={{ ...headingStyle, color: theme.text }}>
            회사 소개
          </h2>
          <p
            className="mt-3 max-w-3xl whitespace-pre-wrap text-sm leading-relaxed"
            style={{ color: theme.muted }}
          >
            {content.about_body || "소개 문구가 아직 없습니다."}
          </p>
          <Highlights items={content.highlights} accent={accent} theme={theme} />
        </div>
      </section>
    </>
  );
}

function BusinessFooter({
  content,
  theme,
}: {
  content: ShopSiteContent;
  theme: ThemeColors;
}) {
  return (
    <section
      className="border-t px-4 py-10 md:px-6 lg:px-8"
      style={{ borderColor: theme.border }}
    >
      <div className="mx-auto max-w-[960px]">
        <h2 className="text-xl font-bold" style={{ color: theme.text }}>
          사업자 정보
        </h2>
        <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <Info label="상호" value={content.business.business_name} theme={theme} />
          <Info label="대표자" value={content.business.ceo_name} theme={theme} />
          <Info
            label="사업자등록번호"
            value={content.business.business_registration_number}
            theme={theme}
          />
          <Info
            label="통신판매업 신고"
            value={content.business.mail_order_number || "신청·확인 중"}
            theme={theme}
          />
          <Info label="주소" value={content.business.business_address} theme={theme} />
          <Info label="고객센터" value={content.business.contact_phone} theme={theme} />
          <Info label="이메일" value={content.business.contact_email} theme={theme} />
        </dl>
      </div>
    </section>
  );
}

function Info({
  label,
  value,
  theme,
}: {
  label: string;
  value: string;
  theme: ThemeColors;
}) {
  if (!value) return null;
  return (
    <div
      className="rounded-xl border px-4 py-3"
      style={{ borderColor: theme.border, backgroundColor: theme.surface }}
    >
      <dt className="text-xs font-semibold" style={{ color: theme.muted }}>
        {label}
      </dt>
      <dd className="mt-1" style={{ color: theme.text }}>
        {value}
      </dd>
    </div>
  );
}
