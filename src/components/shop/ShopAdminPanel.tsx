"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  parseHandoffChecklist,
  type ShopHandoffChecklist,
} from "@/lib/side-shop/handoff";

import { SHOP_ACTION_ALLOWED_FROM, type ShopStatusAction } from "@/lib/side-shop/transitions";

/** 현재 상태에서 해당 액션이 가능한지 (서버 검증과 동일 규칙) */
function canRun(status: string, action: ShopStatusAction): boolean {
  return (SHOP_ACTION_ALLOWED_FROM[action] as readonly string[]).includes(status);
}

interface SiteBrief {
  slug: string;
  status: string;
  preview_token: string | null;
  pending_preview_token: string | null;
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
  has_design_password: boolean;
  business_name: string | null;
  brand_name: string | null;
  tagline: string | null;
  contact_email: string | null;
  submitted_at: string | null;
  created_at: string;
  revision_note: string | null;
  admin_note: string | null;
  handoff_status: string | null;
  handoff_checklist: unknown;
  post_publish_revision_limit: number | null;
  post_publish_revisions_used: number | null;
  revision_cycle_after_publish: boolean | null;
  last_mail_error: string | null;
  last_mail_event: string | null;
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

const HANDOFF_LABEL: Record<string, string> = {
  pending: "몰 반영 전",
  applied: "고객 확인 대기",
  confirmed: "고객 확인 완료",
};

/** Side Shop 운영 승인 패널 */
export function ShopAdminPanel() {
  const [rows, setRows] = useState<ApplicationListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [noteById, setNoteById] = useState<Record<string, string>>({});
  const [revealedPw, setRevealedPw] = useState<Record<string, string>>({});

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
    action:
      | "in_review"
      | "approve"
      | "needs_revision"
      | "reject"
      | "publish"
      | "discard_credential"
      | "save_checklist"
      | "mark_applied"
      | "resend_mail",
    extra?: Record<string, unknown>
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
          ...extra,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setError(payload?.error || "처리에 실패했습니다.");
        return;
      }
      if (action === "discard_credential") {
        setRevealedPw((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "처리 중 오류");
    } finally {
      setBusyId(null);
    }
  }

  async function revealPassword(id: string) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/shop/applications/${id}/credential-reveal`, {
        method: "POST",
      });
      const payload = await res.json();
      if (!res.ok) {
        setError(payload?.error || "비밀번호를 열람하지 못했습니다.");
        return;
      }
      setRevealedPw((prev) => ({ ...prev, [id]: String(payload.data?.password ?? "") }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "열람 중 오류");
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
            const previewToken = row.site?.pending_preview_token || row.site?.preview_token;
            const previewHref = row.site?.slug
              ? previewToken
                ? `/shop/s/${row.site.slug}?token=${previewToken}`
                : `/shop/s/${row.site.slug}`
              : null;
            const used = row.post_publish_revisions_used ?? 0;
            const limit = row.post_publish_revision_limit ?? 1;
            const handoff = row.handoff_status ?? "pending";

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
                      <span className="ml-2 text-xs font-semibold text-slate-400">
                        {HANDOFF_LABEL[handoff] ?? handoff}
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {row.business_name || "—"} ·{" "}
                      {[row.color_preset_id, row.font_preset_id, row.ui_preset_id]
                        .filter(Boolean)
                        .join(" / ") || row.template_id || "조합 없음"}{" "}
                      · {row.contact_email || "이메일 없음"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      게시 후 수정 {used}/{limit}
                      {row.revision_cycle_after_publish ? " · 수정 진행 중" : ""}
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
                            {revealedPw[row.id] || (row.has_design_password ? "••••••••" : "폐기됨")}
                          </span>
                          {row.has_design_password ? (
                            <>
                              <button
                                type="button"
                                disabled={busy}
                                className="text-[#356AE6] hover:underline disabled:opacity-50"
                                onClick={() => void revealPassword(row.id)}
                              >
                                보기
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                className="text-amber-200 hover:underline disabled:opacity-50"
                                onClick={() => void runAction(row.id, "discard_credential")}
                              >
                                폐기
                              </button>
                            </>
                          ) : null}
                        </p>
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-amber-200/80">디자인 계정 미입력</p>
                    )}
                    {row.last_mail_error ? (
                      <p className="mt-2 text-xs text-amber-200/90">메일: {row.last_mail_error}</p>
                    ) : null}
                    {row.last_mail_event ? (
                      <button
                        type="button"
                        disabled={busy}
                        className="mt-2 block text-xs font-semibold text-[#356AE6] hover:underline disabled:opacity-50"
                        onClick={() => void runAction(row.id, "resend_mail")}
                      >
                        메일 다시 보내기
                      </button>
                    ) : null}
                  </div>
                  {previewHref ? (
                    <Link
                      href={previewHref}
                      className="text-xs font-semibold text-[#356AE6] hover:text-[#2B5AD4]"
                    >
                      {row.site?.pending_preview_token ? "수정 미리보기 →" : "미리보기 →"}
                    </Link>
                  ) : null}
                </div>

                <HandoffEditor
                  initial={parseHandoffChecklist(row.handoff_checklist)}
                  handoffStatus={handoff}
                  busy={busy}
                  onRun={(action, checklist) => void runAction(row.id, action, { checklist })}
                />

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
                    disabled={busy || !canRun(row.status, "in_review")}
                    onClick={() => void runAction(row.id, "in_review")}
                    label="검토중"
                  />
                  <ActionBtn
                    disabled={busy || !canRun(row.status, "approve")}
                    primary
                    onClick={() => void runAction(row.id, "approve")}
                    label="승인·미리보기 생성"
                  />
                  <ActionBtn
                    disabled={busy || !canRun(row.status, "needs_revision")}
                    onClick={() => void runAction(row.id, "needs_revision")}
                    label="보완 요청"
                  />
                  <ActionBtn
                    disabled={busy || !canRun(row.status, "reject")}
                    onClick={() => void runAction(row.id, "reject")}
                    label="반려"
                  />
                  <ActionBtn
                    disabled={busy || !canRun(row.status, "publish")}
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

function HandoffEditor({
  initial,
  handoffStatus,
  busy,
  onRun,
}: {
  initial: ShopHandoffChecklist;
  handoffStatus: string;
  busy: boolean;
  onRun: (action: "save_checklist" | "mark_applied", checklist: ShopHandoffChecklist) => void;
}) {
  const [checks, setChecks] = useState(initial);

  useEffect(() => {
    setChecks({ login: initial.login, main: initial.main, brand: initial.brand });
  }, [initial.login, initial.main, initial.brand]);

  const items: { key: keyof ShopHandoffChecklist; label: string }[] = [
    { key: "login", label: "계정 로그인" },
    { key: "main", label: "메인 교체" },
    { key: "brand", label: "로고·색 확인" },
  ];
  const complete = checks.login && checks.main && checks.brand;

  return (
    <div className="mt-4 rounded-xl border border-[#2E425C] bg-[#14263D] px-3 py-3">
      <p className="text-xs font-semibold text-[#F3F5F8]">카페24 반영 체크</p>
      <div className="mt-2 flex flex-wrap gap-3">
        {items.map((item) => (
          <label key={item.key} className="inline-flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={checks[item.key]}
              disabled={busy || handoffStatus === "confirmed"}
              onChange={(e) =>
                setChecks((prev) => ({ ...prev, [item.key]: e.target.checked }))
              }
              className="h-4 w-4 rounded border-[#2E425C]"
            />
            {item.label}
          </label>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <ActionBtn
          disabled={busy || handoffStatus === "confirmed"}
          onClick={() => onRun("save_checklist", checks)}
          label="체크 저장"
        />
        <ActionBtn
          disabled={busy || !complete || handoffStatus !== "pending"}
          primary
          onClick={() => onRun("mark_applied", checks)}
          label="몰 반영 완료"
        />
      </div>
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
