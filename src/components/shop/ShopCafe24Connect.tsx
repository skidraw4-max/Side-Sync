"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

interface ConnectionRow {
  id: string;
  mall_id: string;
  shop_name: string | null;
  company_name: string | null;
  base_domain: string | null;
  updated_at: string;
}

/** Cafe24 OAuth 연결 UI (앱 키 없으면 안내만) */
export function ShopCafe24Connect() {
  const searchParams = useSearchParams();
  const [mallId, setMallId] = useState("");
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [redirectUri, setRedirectUri] = useState("");
  const [connections, setConnections] = useState<ConnectionRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/shop/cafe24/status", { cache: "no-store" });
    const payload = await res.json();
    if (!res.ok) {
      setError(payload?.error || "상태를 불러오지 못했습니다.");
      return;
    }
    setConfigured(Boolean(payload.configured));
    setRedirectUri(String(payload.redirect_uri ?? ""));
    setConnections((payload.connections ?? []) as ConnectionRow[]);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const cafe24 = searchParams.get("cafe24");
    if (cafe24 === "connected") {
      setInfo("카페24 연결이 완료되었습니다.");
      void load();
    } else if (cafe24 === "error") {
      setError(searchParams.get("message") || "카페24 연결에 실패했습니다.");
    }
  }, [searchParams, load]);

  async function connect() {
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      const res = await fetch("/api/shop/cafe24/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mall_id: mallId.trim() }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setError(payload?.error || "연결 시작 실패");
        return;
      }
      window.location.href = payload.authorizeUrl as string;
    } catch (err) {
      setError(err instanceof Error ? err.message : "연결 오류");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-xl border border-[#2E425C] bg-[#1A2B42] p-5">
      <p className="text-sm text-slate-400">
        몰 관리자 계정으로 OAuth 연결하면 상점·사업자 정보를 불러올 수 있습니다. (테마
        배포 API는 이후 단계)
      </p>

      {configured === false ? (
        <p className="mt-3 rounded-xl border border-dashed border-[#2E425C] bg-[#0F1A2A] px-3 py-2 text-xs text-slate-500">
          앱 키 미설정 — Vercel에{" "}
          <code className="text-slate-400">CAFE24_CLIENT_ID</code> /{" "}
          <code className="text-slate-400">CAFE24_CLIENT_SECRET</code> 을 넣고, Cafe24
          개발자센터 Redirect URI에{" "}
          <code className="break-all text-slate-400">{redirectUri || "…/callback"}</code>{" "}
          을 등록하세요.
        </p>
      ) : null}

      {info ? (
        <p className="mt-3 rounded-xl border border-[#16A085]/40 bg-[#16A085]/10 px-3 py-2 text-xs text-[#9FE8D4]">
          {info}
        </p>
      ) : null}
      {error ? (
        <p className="mt-3 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
          {error}
        </p>
      ) : null}

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          value={mallId}
          onChange={(e) => setMallId(e.target.value)}
          placeholder="mall_id (예: yourshop)"
          className="w-full rounded-xl border border-[#2E425C] bg-[#0F1A2A] px-3 py-2.5 text-sm text-[#F3F5F8] placeholder:text-slate-500 focus:border-[#356AE6] focus:outline-none"
        />
        <button
          type="button"
          disabled={busy || !mallId.trim() || configured === false}
          onClick={() => void connect()}
          className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl bg-[#356AE6] px-5 text-sm font-semibold text-white hover:bg-[#2B5AD4] disabled:opacity-50"
        >
          {busy ? "이동 중…" : "카페24 연결"}
        </button>
      </div>

      {connections.length > 0 ? (
        <ul className="mt-4 space-y-2">
          {connections.map((c) => (
            <li
              key={c.id}
              className="rounded-xl border border-[#2E425C] bg-[#0F1A2A] px-3 py-2 text-xs text-slate-300"
            >
              <span className="font-semibold text-[#F3F5F8]">{c.mall_id}</span>
              {c.shop_name ? ` · ${c.shop_name}` : ""}
              {c.company_name ? ` · ${c.company_name}` : ""}
              {c.base_domain ? (
                <span className="mt-0.5 block text-slate-500">{String(c.base_domain)}</span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-xs text-slate-500">연결된 몰이 없습니다.</p>
      )}
    </div>
  );
}
