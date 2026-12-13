"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

interface SiteBrief {
  slug: string;
  status: string;
  preview_token: string | null;
  pending_preview_token: string | null;
}

interface MyApplication {
  id: string;
  status: string;
  template_id: string | null;
  color_preset_id: string | null;
  font_preset_id: string | null;
  ui_preset_id: string | null;
  cafe24_store_url: string | null;
  business_name: string | null;
  brand_name: string | null;
  tagline: string | null;
  logo_path: string | null;
  revision_note: string | null;
  admin_note: string | null;
  submitted_at: string | null;
  created_at: string;
  handoff_status: string | null;
  post_publish_revision_limit: number | null;
  post_publish_revisions_used: number | null;
  revision_cycle_after_publish: boolean | null;
  site: SiteBrief | null;
}

const STATUS_LABEL: Record<string, string> = {
  draft: "임시저장",
  submitted: "접수됨",
  in_review: "검토중",
  needs_revision: "보완 요청",
  rejected: "반려",
  approved: "승인",
  generating: "생성중",
  preview_ready: "미리보기 준비",
  published: "게시됨",
  generation_failed: "생성 실패",
};

/** 신청자용 내 신청 목록 */
export function ShopMyApplications() {
  const [rows, setRows] = useState<MyApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [noteById, setNoteById] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setError(null);
    const res = await fetch("/api/shop/my/applications", { cache: "no-store" });
    const payload = await res.json();
    if (!res.ok) {
      setError(payload?.error || "목록을 불러오지 못했습니다.");
      setRows([]);
      setLoading(false);
      return;
    }
    setRows((payload.data ?? []) as MyApplication[]);
    setLoading(false);
  }, []);

  async function postAction(id: string, path: "confirm" | "revision") {
    const note = (noteById[id] ?? "").trim();
    if (path === "revision" && !note) {
      setError("수정 내용을 입력해 주세요.");
      return;
    }
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/shop/my/applications/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(path === "revision" ? { id, note } : { id }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setError(payload?.error || "처리에 실패했습니다.");
        return;
      }
      setNoteById((prev) => ({ ...prev, [id]: "" }));
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "처리 중 오류");
    } finally {
      setBusyId(null);
    }
  }

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return <p className="text-sm text-slate-400">불러오는 중…</p>;
  }

  if (error) {
    return (
      <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
        {error}
      </p>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#2E425C] bg-[#1A2B42] px-5 py-10 text-center">
        <p className="text-sm text-slate-400">아직 신청 내역이 없습니다.</p>
        <Link
          href="/shop/apply"
          className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-[#356AE6] px-5 text-sm font-semibold text-white hover:bg-[#2B5AD4]"
        >
          제작 신청하기
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {rows.map((row) => {
        const previewHref =
          row.site?.slug &&
          (row.site.status === "published"
            ? `/shop/s/${row.site.slug}`
            : row.site.preview_token
              ? `/shop/s/${row.site.slug}?token=${row.site.preview_token}`
              : `/shop/s/${row.site.slug}`);
        const draftHref =
          row.site?.slug && row.site.pending_preview_token
            ? `/shop/s/${row.site.slug}?token=${row.site.pending_preview_token}`
            : null;

        return (
          <li
            key={row.id}
            className="rounded-xl border border-[#2E425C] bg-[#1A2B42] p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex gap-3">
                {row.logo_path ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={row.logo_path}
                    alt=""
                    className="h-12 w-12 rounded-xl border border-[#2E425C] object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#2E425C] bg-[#0F1A2A] text-xs text-slate-500">
                    LOGO
                  </div>
                )}
                <div>
                  <p className="text-sm font-bold text-[#F3F5F8]">
                    {row.brand_name || "(브랜드 미입력)"}
                    <span className="ml-2 text-xs font-semibold text-[#356AE6]">
                      {STATUS_LABEL[row.status] ?? row.status}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {row.business_name || "—"} ·{" "}
                    {[row.color_preset_id, row.font_preset_id, row.ui_preset_id]
                      .filter(Boolean)
                      .join(" / ") || row.template_id || "조합 없음"}
                  </p>
                  {row.tagline ? (
                    <p className="mt-1 text-xs text-slate-500">{row.tagline}</p>
                  ) : null}
                </div>
              </div>
              <p className="font-mono text-[10px] text-slate-500">
                {row.id.slice(0, 8)}
              </p>
            </div>

            {row.handoff_status === "applied" ? (
              <div className="mt-3 rounded-xl border border-[#356AE6]/40 bg-[#356AE6]/10 px-3 py-3">
                <p className="text-xs text-[#D6E4FF]">
                  카페24에 디자인을 반영했습니다. 몰을 확인한 뒤 아래 버튼을 눌러 주세요.
                  확인하면 저장된 디자인 비밀번호는 삭제됩니다. 카페24에서도 비밀번호를 변경해 주세요.
                </p>
                <button
                  type="button"
                  disabled={busyId === row.id}
                  onClick={() => void postAction(row.id, "confirm")}
                  className="mt-2 inline-flex min-h-9 items-center justify-center rounded-xl bg-[#356AE6] px-3 text-xs font-semibold text-white hover:bg-[#2B5AD4] disabled:opacity-50"
                >
                  몰에 반영된 것을 확인했습니다
                </button>
              </div>
            ) : null}
            {row.handoff_status === "confirmed" ? (
              <p className="mt-3 rounded-xl border border-[#16A085]/40 bg-[#16A085]/10 px-3 py-2 text-xs text-emerald-100">
                몰 반영을 확인했습니다. 카페24 디자인 계정 비밀번호를 변경해 주세요.
              </p>
            ) : null}

            {row.status === "needs_revision" && row.revision_note ? (
              <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-100">
                보완 요청: {row.revision_note}
              </p>
            ) : null}
            {row.status === "rejected" && (row.admin_note || row.revision_note) ? (
              <p className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-100">
                반려: {row.admin_note || row.revision_note}
              </p>
            ) : null}

            <div className="mt-4 flex flex-wrap gap-2">
              {draftHref ? (
                <Link
                  href={draftHref}
                  className="inline-flex min-h-9 items-center justify-center rounded-xl bg-[#356AE6] px-3 text-xs font-semibold text-white hover:bg-[#2B5AD4]"
                >
                  수정 미리보기
                </Link>
              ) : null}
              {previewHref ? (
                <Link
                  href={previewHref}
                  className="inline-flex min-h-9 items-center justify-center rounded-xl bg-[#356AE6] px-3 text-xs font-semibold text-white hover:bg-[#2B5AD4]"
                >
                  {row.site?.status === "published" ? "게시 페이지" : "미리보기"}
                </Link>
              ) : null}
              {row.status === "needs_revision" || row.status === "draft" ? (
                <Link
                  href={`/shop/apply?edit=${row.id}`}
                  className="inline-flex min-h-9 items-center justify-center rounded-xl border border-[#2E425C] bg-[#0F1A2A] px-3 text-xs font-semibold text-[#F3F5F8] hover:bg-[#223550]"
                >
                  수정·재접수
                </Link>
              ) : null}
              {row.status === "published" &&
              (row.post_publish_revisions_used ?? 0) < (row.post_publish_revision_limit ?? 1) ? (
                <div className="mt-3 w-full">
                  <textarea
                    rows={2}
                    placeholder="게시 후 수정할 내용"
                    value={noteById[row.id] ?? ""}
                    onChange={(e) =>
                      setNoteById((prev) => ({ ...prev, [row.id]: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#2E425C] bg-[#0F1A2A] px-3 py-2 text-sm text-[#F3F5F8] placeholder:text-slate-500 focus:border-[#356AE6] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={busyId === row.id}
                    onClick={() => void postAction(row.id, "revision")}
                    className="mt-2 inline-flex min-h-9 items-center justify-center rounded-xl border border-[#2E425C] bg-[#0F1A2A] px-3 text-xs font-semibold text-[#F3F5F8] hover:bg-[#223550] disabled:opacity-50"
                  >
                    수정 요청 ({row.post_publish_revisions_used ?? 0}/
                    {row.post_publish_revision_limit ?? 1})
                  </button>
                </div>
              ) : null}
              {row.status === "published" &&
              (row.post_publish_revisions_used ?? 0) >= (row.post_publish_revision_limit ?? 1) ? (
                <p className="w-full text-xs text-slate-500">
                  게시 후 무료 수정을 모두 사용했습니다. 추가 수정은 운영팀에 문의해 주세요.
                </p>
              ) : null}
              {row.cafe24_store_url ? (
                <a
                  href={row.cafe24_store_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center justify-center rounded-xl border border-[#2E425C] bg-[#0F1A2A] px-3 text-xs font-semibold text-slate-300 hover:bg-[#223550]"
                >
                  카페24 몰
                </a>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
