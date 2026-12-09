"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SIDE_SHOP_TEMPLATES } from "@/lib/side-shop/constants";
import {
  isAllowedShopImage,
  SHOP_ASSET_ACCEPT,
  SHOP_ASSETS_BUCKET,
} from "@/lib/side-shop/storage";

interface ShopApplyFormState {
  cafe24_store_url: string;
  cafe24_design_login_id: string;
  cafe24_design_login_password: string;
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
  cafe24_design_login_id: "",
  cafe24_design_login_password: "",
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

const EDITABLE_STATUSES = new Set(["draft", "needs_revision", "submitted"]);

function fieldClassName(): string {
  return "mt-1.5 w-full rounded-xl border border-[#2E425C] bg-[#0F1A2A] px-3 py-2.5 text-sm text-[#F3F5F8] placeholder:text-slate-500 focus:border-[#356AE6] focus:outline-none focus:ring-1 focus:ring-[#356AE6]";
}

function labelClassName(): string {
  return "block text-xs font-semibold text-slate-300";
}

interface ShopApplyFormProps {
  editId?: string | null;
  initialTemplateId?: string | null;
}

/** Side Shop 제작 신청 폼 — 로고·히어로 업로드 + 수정 재접수 */
export function ShopApplyForm({
  editId = null,
  initialTemplateId = null,
}: ShopApplyFormProps) {
  const router = useRouter();
  const initialTone =
    SIDE_SHOP_TEMPLATES.find((t) => t.id === initialTemplateId)?.tone ?? INITIAL.tone;
  const [form, setForm] = useState<ShopApplyFormState>({
    ...INITIAL,
    template_id:
      SIDE_SHOP_TEMPLATES.some((t) => t.id === initialTemplateId) && initialTemplateId
        ? initialTemplateId
        : INITIAL.template_id,
    tone: initialTone,
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [heroFiles, setHeroFiles] = useState<File[]>([]);
  const [existingLogo, setExistingLogo] = useState<string | null>(null);
  const [existingHeroes, setExistingHeroes] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [loadingEdit, setLoadingEdit] = useState(Boolean(editId));
  const [error, setError] = useState<string | null>(null);
  const [doneId, setDoneId] = useState<string | null>(null);

  const set =
    (key: keyof ShopApplyFormState) =>
    (value: string) => {
      setForm((prev) => ({ ...prev, [key]: value }));
      setError(null);
    };

  useEffect(() => {
    if (!editId) return;

    async function loadEdit() {
      setLoadingEdit(true);
      setError(null);
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          router.push(`/login?redirectTo=${encodeURIComponent(`/shop/apply?edit=${editId}`)}`);
          return;
        }

        const { data, error: loadError } = await (supabase as any)
          .from("shop_applications")
          .select("*")
          .eq("id", editId)
          .eq("user_id", user.id)
          .maybeSingle();

        if (loadError || !data) {
          setError("수정할 신청을 찾을 수 없습니다.");
          setLoadingEdit(false);
          return;
        }
        if (!EDITABLE_STATUSES.has(String(data.status))) {
          setError("현재 상태에서는 수정할 수 없습니다. 내 신청에서 확인해 주세요.");
          setLoadingEdit(false);
          return;
        }

        const highlights = Array.isArray(data.highlights)
          ? (data.highlights as string[]).join("\n")
          : "";

        setForm({
          cafe24_store_url: data.cafe24_store_url ?? "",
          cafe24_design_login_id: data.cafe24_design_login_id ?? "",
          cafe24_design_login_password: "",
          business_name: data.business_name ?? "",
          ceo_name: data.ceo_name ?? "",
          business_registration_number: data.business_registration_number ?? "",
          mail_order_number: data.mail_order_number ?? "",
          business_address: data.business_address ?? "",
          contact_phone: data.contact_phone ?? "",
          contact_email: data.contact_email ?? "",
          contact_channel: data.contact_channel ?? "",
          industry: data.industry ?? "",
          brand_name: data.brand_name ?? "",
          tagline: data.tagline ?? "",
          about_body: data.about_body ?? "",
          primary_color: data.primary_color ?? "#356AE6",
          tone: data.tone ?? "minimal",
          template_id: data.template_id ?? SIDE_SHOP_TEMPLATES[0]?.id ?? "minimal-store",
          highlights,
          cta_shop_url: data.cta_shop_url ?? "",
          cta_inquiry: data.cta_inquiry ?? "",
        });
        setExistingLogo(data.logo_path ?? null);
        setExistingHeroes(
          Array.isArray(data.hero_image_paths) ? (data.hero_image_paths as string[]) : []
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : "불러오기 실패");
      } finally {
        setLoadingEdit(false);
      }
    }

    void loadEdit();
  }, [editId, router]);

  async function uploadAssets(userId: string): Promise<{
    logo_path: string | null;
    hero_image_paths: string[];
  }> {
    const supabase = createClient();
    let logo_path = existingLogo;
    let hero_image_paths = [...existingHeroes];

    if (logoFile || heroFiles.length > 0) {
      await fetch("/api/storage/ensure-shop-bucket", { method: "POST" });
    }

    if (logoFile) {
      if (!isAllowedShopImage(logoFile)) {
        throw new Error("로고는 5MB 이하 PNG/JPEG/WebP/SVG만 가능합니다.");
      }
      const ext = logoFile.name.split(".").pop() || "png";
      const path = `${userId}/logo-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from(SHOP_ASSETS_BUCKET)
        .upload(path, logoFile, { upsert: true });
      if (upErr) throw new Error(upErr.message || "로고 업로드 실패");
      const { data } = supabase.storage.from(SHOP_ASSETS_BUCKET).getPublicUrl(path);
      logo_path = data.publicUrl;
    }

    if (heroFiles.length > 0) {
      const uploaded: string[] = [];
      for (const [i, file] of heroFiles.slice(0, 3).entries()) {
        if (!isAllowedShopImage(file)) {
          throw new Error("히어로 이미지는 5MB 이하 PNG/JPEG/WebP/SVG만 가능합니다.");
        }
        const ext = file.name.split(".").pop() || "jpg";
        const path = `${userId}/hero-${Date.now()}-${i}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from(SHOP_ASSETS_BUCKET)
          .upload(path, file, { upsert: true });
        if (upErr) throw new Error(upErr.message || "히어로 업로드 실패");
        const { data } = supabase.storage.from(SHOP_ASSETS_BUCKET).getPublicUrl(path);
        uploaded.push(data.publicUrl);
      }
      hero_image_paths = uploaded;
    }

    return { logo_path, hero_image_paths };
  }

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
        const redirect = encodeURIComponent(
          editId ? `/shop/apply?edit=${editId}` : "/shop/apply"
        );
        router.push(`/login?redirectTo=${redirect}`);
        return;
      }

      const highlights = form.highlights
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const assets = await uploadAssets(user.id);
      const res = await fetch("/api/shop/my/applications/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editId || undefined,
          template_id: form.template_id,
          cafe24_store_url: form.cafe24_store_url.trim(),
          cafe24_design_login_id: form.cafe24_design_login_id.trim(),
          cafe24_design_login_password: form.cafe24_design_login_password,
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
          logo_path: assets.logo_path,
          hero_image_paths: assets.hero_image_paths,
          highlights,
          cta_shop_url: form.cta_shop_url.trim() || form.cafe24_store_url.trim() || null,
          cta_inquiry: form.cta_inquiry.trim() || null,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setError(payload?.error || "신청 저장에 실패했습니다.");
        return;
      }
      setDoneId(String(payload.data.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "신청 중 오류가 발생했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingEdit) {
    return <p className="text-sm text-slate-400">신청 불러오는 중…</p>;
  }

  if (doneId) {
    return (
      <div className="rounded-xl border border-[#2E425C] bg-[#1A2B42] p-6 text-center">
        <p className="text-xs font-bold tracking-wide text-[#16A085]">SUBMITTED</p>
        <h2 className="mt-2 text-lg font-bold text-[#F3F5F8]">
          {editId ? "재접수되었습니다" : "신청이 접수되었습니다"}
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          운영 검토 후 안내드립니다. 접수 번호:{" "}
          <span className="font-mono text-xs text-slate-300">{doneId.slice(0, 8)}</span>
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/shop/my"
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#356AE6] px-5 text-sm font-semibold text-white hover:bg-[#2B5AD4]"
          >
            내 신청 보기
          </Link>
          <Link
            href="/shop"
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#2E425C] bg-[#0F1A2A] px-5 text-sm font-semibold text-[#F3F5F8] hover:bg-[#223550]"
          >
            Side Shop 홈
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {editId ? (
        <p className="rounded-xl border border-[#356AE6]/30 bg-[#356AE6]/10 px-4 py-3 text-xs text-[#B8D0FF]">
          기존 신청을 수정·재접수합니다.
        </p>
      ) : null}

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
          <div className="sm:col-span-2 rounded-xl border border-[#356AE6]/25 bg-[#356AE6]/10 p-4">
            <p className="text-xs font-bold text-[#B8D0FF]">Cafe24 디자인 편집 계정 *</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              운영팀이 카페24 관리자에서 디자인을 직접 수정할 수 있도록,{" "}
              <strong className="font-semibold text-slate-300">디자인 편집 권한이 있는</strong>{" "}
              계정을 만들어 ID·비밀번호를 전달해 주세요. (대표 계정 공유보다 전용 운영자 계정
              권장)
            </p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className={labelClassName()} htmlFor="cafe24_design_login_id">
                  디자인 계정 ID *
                </label>
                <input
                  id="cafe24_design_login_id"
                  required
                  autoComplete="off"
                  value={form.cafe24_design_login_id}
                  onChange={(e) => set("cafe24_design_login_id")(e.target.value)}
                  className={fieldClassName()}
                />
              </div>
              <div>
                <label className={labelClassName()} htmlFor="cafe24_design_login_password">
                  디자인 계정 비밀번호 {editId ? "(변경 시에만 입력)" : "*"}
                </label>
                <input
                  id="cafe24_design_login_password"
                  required={!editId}
                  type="password"
                  autoComplete="new-password"
                  value={form.cafe24_design_login_password}
                  onChange={(e) => set("cafe24_design_login_password")(e.target.value)}
                  className={fieldClassName()}
                />
              </div>
            </div>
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
        <h2 className="text-sm font-bold text-[#F3F5F8]">로고 · 히어로</h2>
        <p className="mt-1 text-xs text-slate-500">PNG/JPEG/WebP/SVG · 파일당 최대 5MB</p>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClassName()} htmlFor="logo">
              로고
            </label>
            <input
              id="logo"
              type="file"
              accept={SHOP_ASSET_ACCEPT}
              onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)}
              className="mt-1.5 block w-full text-sm text-slate-400 file:mr-3 file:rounded-xl file:border-0 file:bg-[#356AE6] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white"
            />
            {existingLogo && !logoFile ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={existingLogo}
                alt=""
                className="mt-2 h-14 w-14 rounded-xl border border-[#2E425C] object-cover"
              />
            ) : null}
          </div>
          <div>
            <label className={labelClassName()} htmlFor="heroes">
              히어로 이미지 (최대 3장)
            </label>
            <input
              id="heroes"
              type="file"
              accept={SHOP_ASSET_ACCEPT}
              multiple
              onChange={(e) => setHeroFiles(Array.from(e.target.files ?? []).slice(0, 3))}
              className="mt-1.5 block w-full text-sm text-slate-400 file:mr-3 file:rounded-xl file:border-0 file:bg-[#356AE6] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white"
            />
            {existingHeroes.length > 0 && heroFiles.length === 0 ? (
              <div className="mt-2 flex gap-2">
                {existingHeroes.map((url) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={url}
                    src={url}
                    alt=""
                    className="h-14 w-20 rounded-xl border border-[#2E425C] object-cover"
                  />
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[#2E425C] bg-[#1A2B42] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#F3F5F8]">템플릿 *</h2>
          <Link
            href="/shop/templates"
            className="text-xs font-semibold text-[#356AE6] hover:text-[#2B5AD4]"
          >
            컨셉 전체 보기 →
          </Link>
        </div>
        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {SIDE_SHOP_TEMPLATES.map((t) => {
            const selected = form.template_id === t.id;
            return (
              <li key={t.id} className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    set("template_id")(t.id);
                    set("tone")(t.tone);
                  }}
                  className={`w-full flex-1 rounded-xl border p-4 text-left transition-colors ${
                    selected
                      ? "border-[#356AE6] bg-[#356AE6]/15"
                      : "border-[#2E425C] bg-[#0F1A2A] hover:bg-[#223550]"
                  }`}
                >
                  <p className="text-sm font-bold text-[#F3F5F8]">{t.name}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{t.summary}</p>
                </button>
                <Link
                  href={`/shop/templates/${t.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-center text-[11px] font-semibold text-slate-400 hover:text-[#356AE6]"
                >
                  미리보기 ↗
                </Link>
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
        로그인한 계정으로 접수됩니다. 미로그인 시 로그인 화면으로 이동합니다.
      </p>

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <Link
          href="/shop/my"
          className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#2E425C] bg-[#1A2B42] px-5 text-sm font-semibold text-[#F3F5F8] hover:bg-[#223550]"
        >
          내 신청
        </Link>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#356AE6] px-5 text-sm font-semibold text-white hover:bg-[#2B5AD4] disabled:opacity-60"
        >
          {submitting ? "접수 중…" : editId ? "수정·재접수" : "제작 신청 접수"}
        </button>
      </div>
    </form>
  );
}
