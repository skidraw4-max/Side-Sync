import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

/** JSON 본문을 안전하게 파싱 (잘못된 JSON·비객체는 null) */
export async function readJsonObject(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await req.json();
    if (body && typeof body === "object" && !Array.isArray(body)) {
      return body as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

/** 문자열 필드: 공백 제거 후 길이 검증. 값이 없으면 undefined, 형식 오류면 Error */
export function optionalString(
  value: unknown,
  label: string,
  maxLength: number
): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") throw new Error(`${label} 형식이 올바르지 않습니다.`);
  const v = value.trim();
  if (v.length > maxLength) throw new Error(`${label}은(는) ${maxLength}자 이하여야 합니다.`);
  return v;
}

export function requiredString(
  value: unknown,
  label: string,
  maxLength: number,
  minLength = 1
): string {
  const v = optionalString(value, label, maxLength);
  if (!v) throw new Error(`${label}을(를) 입력해주세요.`);
  if (v.length < minLength) throw new Error(`${label}은(는) ${minLength}자 이상이어야 합니다.`);
  return v;
}

/** 문자열 배열 필드: 항목 수·길이 제한, 중복 제거 */
export function stringArray(
  value: unknown,
  label: string,
  maxItems: number,
  maxItemLength: number
): string[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new Error(`${label} 형식이 올바르지 않습니다.`);
  if (value.length > maxItems) throw new Error(`${label}은(는) 최대 ${maxItems}개까지 입력할 수 있습니다.`);
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") throw new Error(`${label} 항목 형식이 올바르지 않습니다.`);
    const t = item.trim();
    if (!t) continue;
    if (t.length > maxItemLength) {
      throw new Error(`${label} 항목은 ${maxItemLength}자 이하여야 합니다.`);
    }
    if (!out.includes(t)) out.push(t);
  }
  return out;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

/** YYYY-MM-DD 또는 ISO 8601 날짜(시간) 문자열인지 */
export function isDateString(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (!/^\d{4}-\d{2}-\d{2}([T ][\d:.]+(Z|[+-]\d{2}:?\d{2})?)?$/.test(value)) return false;
  return !Number.isNaN(Date.parse(value));
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

type RateLimitResult = { ok: true } | { ok: false; retryAfterSec: number };

/** 인메모리 폴백 (DB 연결 불가·service role 미설정 시) */
const buckets = new Map<string, { count: number; resetAt: number }>();

function memoryRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const entry = buckets.get(key);

  if (!entry || entry.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
    }
    return { ok: true };
  }

  entry.count += 1;
  if (entry.count > limit) {
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
  }
  return { ok: true };
}

type RpcClient = {
  rpc: (
    fn: string,
    args: Record<string, unknown>
  ) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
};

/**
 * 고정 윈도우 요청 제한.
 * 1순위: DB 함수 `check_rate_limit` (모든 서버리스 인스턴스가 공유하는 전역 제한)
 * 2순위: DB 사용 불가 시 프로세스 메모리 (인스턴스 단위). 제한 확인 실패로 서비스가 막히지는 않습니다.
 */
export async function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const admin = createAdminClient() as unknown as RpcClient | null;
  if (admin) {
    try {
      const { data, error } = await admin.rpc("check_rate_limit", {
        p_key: key,
        p_limit: limit,
        p_window_seconds: Math.max(1, Math.ceil(windowMs / 1000)),
      });
      const row = Array.isArray(data)
        ? (data[0] as { allowed?: boolean; retry_after?: number } | undefined)
        : undefined;
      if (!error && row && typeof row.allowed === "boolean") {
        return row.allowed
          ? { ok: true }
          : { ok: false, retryAfterSec: Math.max(1, row.retry_after ?? 1) };
      }
    } catch {
      /* 폴백 */
    }
  }
  return memoryRateLimit(key, limit, windowMs);
}

export function tooManyRequests(retryAfterSec: number) {
  return NextResponse.json(
    { error: "요청이 너무 많습니다. 잠시 후 다시 시도해주세요." },
    { status: 429, headers: { "Retry-After": String(retryAfterSec) } }
  );
}
