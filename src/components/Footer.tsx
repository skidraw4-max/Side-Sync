import Link from "next/link";
import { BrandLogoMark } from "@/components/BrandLogo";
import CookieSettingsButton from "@/components/CookieSettingsButton";
import { COMPANY } from "@/lib/constants/company";

const footerLinks = [
  { label: "회사소개", href: "/about" },
  { label: "Side Shop", href: "https://shop.sidesync.io" },
  { label: "이용약관", href: "/terms" },
  { label: "개인정보처리방침", href: "/privacy" },
  { label: "고객지원", href: COMPANY.emailMailto },
] as const;

interface FooterProps {
  variant?: "default" | "compact" | "stitch";
}

function BusinessDisclosure() {
  return (
    <div className="mt-8 space-y-1.5 text-center text-xs leading-relaxed text-slate-500 md:text-left">
      <p>
        <span className="text-slate-400">상호명</span> : {COMPANY.tradeName}(
        {COMPANY.tradeNameEn})
        <span className="mx-1.5 text-slate-300" aria-hidden>
          |
        </span>
        <span className="text-slate-400">대표자명</span> : {COMPANY.ceo}
      </p>
      <p>
        <span className="text-slate-400">사업자등록번호</span> :{" "}
        {COMPANY.businessRegistrationNumber}{" "}
        <a
          href={COMPANY.businessInfoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#356AE6] underline-offset-2 hover:underline"
        >
          사업자정보확인
        </a>
        <span className="mx-1.5 text-slate-300" aria-hidden>
          |
        </span>
        <span className="text-slate-400">통신판매업 신고번호</span> :{" "}
        {COMPANY.mailOrderRegistrationNumber}
      </p>
      <p>
        <span className="text-slate-400">주소</span> : {COMPANY.address}
      </p>
      <p>
        <span className="text-slate-400">이메일</span> :{" "}
        <a
          href={COMPANY.emailMailto}
          className="text-[#356AE6] underline-offset-2 hover:underline"
        >
          {COMPANY.email}
        </a>
      </p>
    </div>
  );
}

function FooterNav() {
  return (
    <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 md:justify-end">
      {footerLinks.map((link) =>
        link.href.startsWith("mailto:") ? (
          <a
            key={link.label}
            href={link.href}
            className="text-sm text-slate-400 transition-colors hover:text-[#F3F5F8]"
          >
            {link.label}
          </a>
        ) : (
          <Link
            key={link.label}
            href={link.href}
            className="text-sm text-slate-400 transition-colors hover:text-[#F3F5F8]"
          >
            {link.label}
          </Link>
        )
      )}
      <CookieSettingsButton />
    </nav>
  );
}

export default function Footer({ variant = "default" }: FooterProps) {
  if (variant === "compact") {
    return (
      <footer className="mt-auto border-t border-[#2E425C] px-4 py-8 text-center">
        <p className="text-xs leading-relaxed text-slate-500">
          {COMPANY.tradeName}({COMPANY.tradeNameEn}) · 사업자등록번호{" "}
          {COMPANY.businessRegistrationNumber}
        </p>
        <p className="mt-2 text-sm text-gray-400">
          © {COMPANY.copyrightYear} {COMPANY.serviceName}. All rights reserved.
        </p>
      </footer>
    );
  }

  return (
    <footer className="mt-4 border-t border-[#2E425C] bg-[#1A2B42] px-4 py-10 md:mt-5 md:px-6 lg:px-8">
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="flex items-center gap-0.5">
            <BrandLogoMark size={64} />
            <span className="text-lg font-semibold text-[#F3F5F8]">{COMPANY.serviceName}</span>
          </div>
          <FooterNav />
        </div>
        <p className="mt-5 max-w-3xl text-sm leading-relaxed text-slate-400 md:mx-auto md:text-center">
          {COMPANY.tagline}
        </p>
        <BusinessDisclosure />
        <p className="mt-5 text-center text-sm text-slate-500">
          © {COMPANY.copyrightYear} {COMPANY.serviceName} Platform. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
