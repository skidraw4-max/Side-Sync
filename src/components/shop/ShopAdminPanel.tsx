"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

interface SiteBrief {
  slug: string;
  status: string;
  preview_token: string | null;
}

interface ApplicationListItem {
  id: string;
  status: string;
  template_id: string | null;
  color_preset_id: string | null;
  font_preset_id: string | null;
  ui_preset_id: string | null;
  cafe24_store_url: string | null;
  cafe24_design_login_id: string | null;
  cafe24_design_login_password: string | null;
  business_name: string | null;
  brand_name: string | null;
  tagline: string | null;
  contact_email: string | null;
  submitted_at: string | null;
  created_at: string;
  revision_note: string | null;
  admin_note: string | null;
  site: SiteBrief | null;
}

const STATUS_LABEL: Record<string, string> = {
  draft: "임시",
  submitted: "접수",
  in_review: "검토중",
  needs_revision: "보완요청",
  rejected: "반려",
  approved: "승인",
  generating: "생성중",
  preview_ready: "미리보기",
  published: "게시",
  generation_failed: "생성실패",
};

/** Side Shop 운영 승인 패널 */
export function ShopAdminPanel() {
  const [rows, setRows] = useState<ApplicationListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [noteById, setNoteById] = useState<Record<string, string>>({});
  const [revealPw, setRevealPw] = useState<Record<string, boolean>>({});

  const load = useCallback(async () => {
    setError(null);
    const res = await fetch("/api/shop/applications", { cache: "no-store" });
    const payload = await res.json();
    if (!res.ok) {
      setError(payload?.error || "목록을 불러오지 못했습니다.");
      setRows([]);
      setLoading(false);
      return;
    }
    setRows((payload.data ?? []) as ApplicationListItem[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function runAction(
    id: string,
    action: "in_review" | "approve" | "needs_revision" | "reject" | "publish"
  ) {
    const note = (noteById[id] ?? "").trim();
    if ((action === "needs_revision" || action === "reject") && !note) {
      setError("보완/반려 시 사유를 입력해 주세요.");
      return;
    }

    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/shop/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          revision_note: note,
          admin_note: note,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setError(payload?.error || "처리에 실패했습니다.");
        return;
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "처리 중 오류");
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return <p className="text-sm text-slate-400">불러오는 중…</p>;
  }

  return (
    <div className="space-y-4">
      {error ? (
        <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      ) : null}

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#2E425C] bg-[#1A2B42] px-5 py-8 text-center text-sm text-slate-400">
          접수된 신청이 없습니다.
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((row) => {
            const busy = busyId === row.id;
            const previewHref =
              row.site?.slug && row.site.preview_token
                ? `/shop/s/${row.site.slug}?token=${row.site.preview_token}`
                : row.site?.slug
                  ? `/shop/s/${row.site.slug}`
                  : null;

            return (
              <li
                key={row.id}
                className="rounded-xl border border-[#2E425C] bg-[#1A2B42] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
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
                        .join(" / ") || row.template_id || "조합 없음"}{" "}
                      · {row.contact_email || "이메일 없음"}
                    </p>
                    {row.tagline ? (
                      <p className="mt-1 text-xs text-slate-500">{row.tagline}</p>
                    ) : null}
                    {row.cafe24_store_url ? (
                      <a
                        href={row.cafe24_store_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-block text-xs text-[#8EB4FF] hover:underline"
                      >
                        {row.cafe24_store_url}
                      </a>
                    ) : null}
                    {row.cafe24_design_login_id ? (
                      <div className="mt-2 rounded-xl border border-[#2E425C] bg-[#0F1A2A] px-3 py-2 text-xs text-slate-300">
                        <p>
                          <span className="text-slate-500">디자인 ID</span>{" "}
                          <span className="font-mono">{row.cafe24_design_login_id}</span>
                        </p>
                        <p className="mt-1 flex flex-wrap items-center gap-2">
                          <span className="text-slate-500">PW</span>
                          <span className="font-mono">
                            {revealPw[row.id]
                              ? row.cafe24_design_login_password || "(없음)"
                              : "••••••••"}
                          </span>
                          <button
                            type="button"
                            className="text-[#356AE6] hover:underline"
                            onClick={() =>
                              setRevealPw((prev) => ({
                                ...prev,
                                [row.id]: !prev[row.id],
                              }))
                            }
                          >
                            {revealPw[row.id] ? "숨기기" : "보기"}
                          </button>
                        </p>
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-amber-200/80">디자인 계정 미입력</p>
                    )}
                  </div>
                  {previewHref ? (
                    <Link
                      href={previewHref}
                      className="text-xs font-semibold text-[#356AE6] hover:text-[#2B5AD4]"
                    >
                      미리보기 →
                    </Link>
                  ) : null}
                </div>

                <textarea
                  rows={2}
                  placeholder="보완/반려 사유 (해당 액션 시 필수)"
                  value={noteById[row.id] ?? ""}
                  onChange={(e) =>
                    setNoteById((prev) => ({ ...prev, [row.id]: e.target.value }))
                  }
                  className="mt-4 w-full rounded-xl border border-[#2E425C] bg-[#0F1A2A] px-3 py-2 text-sm text-[#F3F5F8] placeholder:text-slate-500 focus:border-[#356AE6] focus:outline-none"
                />

                <div className="mt-3 flex flex-wrap gap-2">
                  <ActionBtn
                    disabled={busy}
                    onClick={() => void runAction(row.id, "in_review")}
                    label="검토중"
                  />
                  <ActionBtn
                    disabled={busy}
                    primary
                    onClick={() => void runAction(row.id, "approve")}
                    label="승인·미리보기 생성"
                  />
                  <ActionBtn
                    disabled={busy}
                    onClick={() => void runAction(row.id, "needs_revision")}
                    label="보완 요청"
                  />
                  <ActionBtn
                    disabled={busy}
                    onClick={() => void runAction(row.id, "reject")}
                    label="반려"
                  />
                  <ActionBtn
                    disabled={busy || row.status !== "preview_ready"}
                    onClick={() => void runAction(row.id, "publish")}
                    label="게시"
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function ActionBtn({
  label,
  onClick,
  disabled,
  primary,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex min-h-9 items-center justify-center rounded-xl px-3 text-xs font-semibold disabled:opacity-50 ${
        primary
          ? "bg-[#356AE6] text-white hover:bg-[#2B5AD4]"
          : "border border-[#2E425C] bg-[#0F1A2A] text-[#F3F5F8] hover:bg-[#223550]"
      }`}
    >
      {label}
    </button>
  );
}
