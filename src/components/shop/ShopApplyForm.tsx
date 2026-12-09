"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SIDE_SHOP_TEMPLATES } from "@/lib/side-shop/constants";

interface ShopApplyFormState {
  cafe24_store_url: string;
  business_name: string;
  ceo_name: string;
  business_registration_number: string;
  mail_order_number: string;
  business_address: string;
  contact_phone: string;
  contact_email: string;
  contact_channel: string;
  industry: string;
  brand_name: string;
  tagline: string;
  about_body: string;
  primary_color: string;
  tone: string;
  template_id: string;
  highlights: string;
  cta_shop_url: string;
  cta_inquiry: string;
}

const INITIAL: ShopApplyFormState = {
  cafe24_store_url: "",
  business_name: "",
  ceo_name: "",
  business_registration_number: "",
  mail_order_number: "",
  business_address: "",
  contact_phone: "",
  contact_email: "",
  contact_channel: "",
  industry: "",
  brand_name: "",
  tagline: "",
  about_body: "",
  primary_color: "#356AE6",
  tone: "minimal",
  template_id: SIDE_SHOP_TEMPLATES[0]?.id ?? "minimal-store",
  highlights: "",
  cta_shop_url: "",
  cta_inquiry: "",
};

function fieldClassName(): string {
  return "mt-1.5 w-full rounded-xl border border-[#2E425C] bg-[#0F1A2A] px-3 py-2.5 text-sm text-[#F3F5F8] placeholder:text-slate-500 focus:border-[#356AE6] focus:outline-none focus:ring-1 focus:ring-[#356AE6]";
}

function labelClassName(): string {
  return "block text-xs font-semibold text-slate-300";
}

/** Side Shop 제작 신청 폼 — 로그인 사용자만 접수 */
export function ShopApplyForm() {
  const router = useRouter();
  const [form, setForm] = useState<ShopApplyFormState>(INITIAL);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneId, setDoneId] = useState<string | null>(null);

  const set =
    (key: keyof ShopApplyFormState) =>
    (value: string) => {
      setForm((prev) => ({ ...prev, [key]: value }));
      setError(null);
    };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const supabase = createClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        const redirect = encodeURIComponent("/shop/apply");
        router.push(`/login?redirectTo=${redirect}`);
        return;
      }

      const highlights = form.highlights
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const now = new Date().toISOString();
      const payload = {
        user_id: user.id,
        status: "submitted",
        template_id: form.template_id,
        cafe24_store_url: form.cafe24_store_url.trim(),
        business_name: form.business_name.trim(),
        ceo_name: form.ceo_name.trim(),
        business_registration_number: form.business_registration_number.trim(),
        mail_order_number: form.mail_order_number.trim() || null,
        business_address: form.business_address.trim(),
        contact_phone: form.contact_phone.trim(),
        contact_email: form.contact_email.trim(),
        contact_channel: form.contact_channel.trim() || null,
        industry: form.industry.trim() || null,
        brand_name: form.brand_name.trim(),
        tagline: form.tagline.trim(),
        about_body: form.about_body.trim(),
        primary_color: form.primary_color.trim() || null,
        tone: form.tone || null,
        highlights,
        cta_shop_url: form.cta_shop_url.trim() || form.cafe24_store_url.trim() || null,
        cta_inquiry: form.cta_inquiry.trim() || null,
        submitted_at: now,
        updated_at: now,
      };

      // Database 타입에 Relationships가 없는 기존 테이블과 혼재 → insert 추론 never 회피
      const { data, error: insertError } = await (supabase as any)
        .from("shop_applications")
        .insert(payload)
        .select("id")
        .single();

      if (insertError) {
        setError(insertError.message || "신청 저장에 실패했습니다.");
        return;
      }

      setDoneId(String(data.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "신청 중 오류가 발생했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  if (doneId) {
    return (
      <div className="rounded-xl border border-[#2E425C] bg-[#1A2B42] p-6 text-center">
        <p className="text-xs font-bold tracking-wide text-[#16A085]">SUBMITTED</p>
        <h2 className="mt-2 text-lg font-bold text-[#F3F5F8]">신청이 접수되었습니다</h2>
        <p className="mt-2 text-sm text-slate-400">
          운영 검토 후 안내드립니다. 접수 번호:{" "}
          <span className="font-mono text-xs text-slate-300">{doneId.slice(0, 8)}</span>
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/shop"
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#2E425C] bg-[#0F1A2A] px-5 text-sm font-semibold text-[#F3F5F8] hover:bg-[#223550]"
          >
            Side Shop 홈
          </Link>
          <button
            type="button"
            onClick={() => {
              setDoneId(null);
              setForm(INITIAL);
            }}
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#356AE6] px-5 text-sm font-semibold text-white hover:bg-[#2B5AD4]"
          >
            추가 신청
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <section className="rounded-xl border border-[#2E425C] bg-[#1A2B42] p-5">
        <h2 className="text-sm font-bold text-[#F3F5F8]">카페24 · 사업자</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelClassName()} htmlFor="cafe24_store_url">
              카페24 쇼핑몰 URL *
            </label>
            <input
              id="cafe24_store_url"
              required
              type="url"
              placeholder="https://example.cafe24.com"
              value={form.cafe24_store_url}
              onChange={(e) => set("cafe24_store_url")(e.target.value)}
              className={fieldClassName()}
            />
          </div>
          <div>
            <label className={labelClassName()} htmlFor="business_name">
              상호 *
            </label>
            <input
              id="business_name"
              required
              value={form.business_name}
              onChange={(e) => set("business_name")(e.target.value)}
              className={fieldClassName()}
            />
          </div>
          <div>
            <label className={labelClassName()} htmlFor="ceo_name">
              대표자 *
            </label>
            <input
              id="ceo_name"
              required
              value={form.ceo_name}
              onChange={(e) => set("ceo_name")(e.target.value)}
              className={fieldClassName()}
            />
          </div>
          <div>
            <label className={labelClassName()} htmlFor="business_registration_number">
              사업자등록번호 *
            </label>
            <input
              id="business_registration_number"
              required
              value={form.business_registration_number}
              onChange={(e) => set("business_registration_number")(e.target.value)}
              className={fieldClassName()}
            />
          </div>
          <div>
            <label className={labelClassName()} htmlFor="mail_order_number">
              통신판매업 신고번호
            </label>
            <input
              id="mail_order_number"
              value={form.mail_order_number}
              onChange={(e) => set("mail_order_number")(e.target.value)}
              className={fieldClassName()}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClassName()} htmlFor="business_address">
              사업장 주소 *
            </label>
            <input
              id="business_address"
              required
              value={form.business_address}
              onChange={(e) => set("business_address")(e.target.value)}
              className={fieldClassName()}
            />
          </div>
          <div>
            <label className={labelClassName()} htmlFor="contact_phone">
              고객센터 전화 *
            </label>
            <input
              id="contact_phone"
              required
              type="tel"
              value={form.contact_phone}
              onChange={(e) => set("contact_phone")(e.target.value)}
              className={fieldClassName()}
            />
          </div>
          <div>
            <label className={labelClassName()} htmlFor="contact_email">
              연락 이메일 *
            </label>
            <input
              id="contact_email"
              required
              type="email"
              value={form.contact_email}
              onChange={(e) => set("contact_email")(e.target.value)}
              className={fieldClassName()}
            />
          </div>
          <div>
            <label className={labelClassName()} htmlFor="contact_channel">
              추가 채널 (카카오 등)
            </label>
            <input
              id="contact_channel"
              value={form.contact_channel}
              onChange={(e) => set("contact_channel")(e.target.value)}
              className={fieldClassName()}
            />
          </div>
          <div>
            <label className={labelClassName()} htmlFor="industry">
              업종
            </label>
            <input
              id="industry"
              value={form.industry}
              onChange={(e) => set("industry")(e.target.value)}
              className={fieldClassName()}
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[#2E425C] bg-[#1A2B42] p-5">
        <h2 className="text-sm font-bold text-[#F3F5F8]">브랜드 · 소개</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClassName()} htmlFor="brand_name">
              브랜드명 *
            </label>
            <input
              id="brand_name"
              required
              value={form.brand_name}
              onChange={(e) => set("brand_name")(e.target.value)}
              className={fieldClassName()}
            />
          </div>
          <div>
            <label className={labelClassName()} htmlFor="tagline">
              한 줄 소개 *
            </label>
            <input
              id="tagline"
              required
              maxLength={120}
              value={form.tagline}
              onChange={(e) => set("tagline")(e.target.value)}
              className={fieldClassName()}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClassName()} htmlFor="about_body">
              상세 소개 *
            </label>
            <textarea
              id="about_body"
              required
              rows={5}
              value={form.about_body}
              onChange={(e) => set("about_body")(e.target.value)}
              className={fieldClassName()}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClassName()} htmlFor="highlights">
              핵심 포인트 (줄바꿈으로 구분)
            </label>
            <textarea
              id="highlights"
              rows={3}
              placeholder={"무료 배송\n국내 제작"}
              value={form.highlights}
              onChange={(e) => set("highlights")(e.target.value)}
              className={fieldClassName()}
            />
          </div>
          <div>
            <label className={labelClassName()} htmlFor="primary_color">
              브랜드 컬러
            </label>
            <input
              id="primary_color"
              type="color"
              value={form.primary_color}
              onChange={(e) => set("primary_color")(e.target.value)}
              className="mt-1.5 h-10 w-full cursor-pointer rounded-xl border border-[#2E425C] bg-[#0F1A2A] p-1"
            />
          </div>
          <div>
            <label className={labelClassName()} htmlFor="tone">
              톤
            </label>
            <select
              id="tone"
              value={form.tone}
              onChange={(e) => set("tone")(e.target.value)}
              className={fieldClassName()}
            >
              <option value="minimal">미니멀</option>
              <option value="brand">브랜드/감성</option>
              <option value="b2b">B2B/전문</option>
            </select>
          </div>
          <div>
            <label className={labelClassName()} htmlFor="cta_shop_url">
              상점 CTA URL
            </label>
            <input
              id="cta_shop_url"
              type="url"
              placeholder="비우면 카페24 URL 사용"
              value={form.cta_shop_url}
              onChange={(e) => set("cta_shop_url")(e.target.value)}
              className={fieldClassName()}
            />
          </div>
          <div>
            <label className={labelClassName()} htmlFor="cta_inquiry">
              문의 CTA 문구
            </label>
            <input
              id="cta_inquiry"
              value={form.cta_inquiry}
              onChange={(e) => set("cta_inquiry")(e.target.value)}
              className={fieldClassName()}
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[#2E425C] bg-[#1A2B42] p-5">
        <h2 className="text-sm font-bold text-[#F3F5F8]">템플릿 *</h2>
        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {SIDE_SHOP_TEMPLATES.map((t) => {
            const selected = form.template_id === t.id;
            return (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => {
                    set("template_id")(t.id);
                    set("tone")(t.tone);
                  }}
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${
                    selected
                      ? "border-[#356AE6] bg-[#356AE6]/15"
                      : "border-[#2E425C] bg-[#0F1A2A] hover:bg-[#223550]"
                  }`}
                >
                  <p className="text-sm font-bold text-[#F3F5F8]">{t.name}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{t.summary}</p>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {error ? (
        <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      ) : null}

      <p className="text-xs text-slate-500">
        로그인한 계정으로 접수됩니다. 미로그인 시 로그인 화면으로 이동합니다. 로고·이미지
        업로드는 다음 단계에서 연결합니다.
      </p>

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <Link
          href="/shop/cafe24"
          className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#2E425C] bg-[#1A2B42] px-5 text-sm font-semibold text-[#F3F5F8] hover:bg-[#223550]"
        >
          ← 카페24 가이드
        </Link>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#356AE6] px-5 text-sm font-semibold text-white hover:bg-[#2B5AD4] disabled:opacity-60"
        >
          {submitting ? "접수 중…" : "제작 신청 접수"}
        </button>
      </div>
    </form>
  );
}
