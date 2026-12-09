/** Cafe24 Admin API 연동 기반 */

export const CAFE24_API_VERSION = "2024-12-02";
export const CAFE24_DEFAULT_SCOPES = "mall.read_store mall.read_product";

export interface Cafe24EnvConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  configured: boolean;
}

export function getCafe24EnvConfig(): Cafe24EnvConfig {
  const clientId = (process.env.CAFE24_CLIENT_ID ?? "").trim();
  const clientSecret = (process.env.CAFE24_CLIENT_SECRET ?? "").trim();
  const redirectUri =
    (process.env.CAFE24_REDIRECT_URI ?? "").trim() ||
    "https://sidesync.io/api/shop/cafe24/callback";

  return {
    clientId,
    clientSecret,
    redirectUri,
    configured: Boolean(clientId && clientSecret),
  };
}

/** https://mallid.cafe24.com → mallid */
export function parseCafe24MallId(storeUrl: string): string | null {
  try {
    const u = new URL(storeUrl.trim());
    const host = u.hostname.toLowerCase();
    const m = host.match(/^([a-z0-9-]+)\.cafe24\.com$/i);
    if (m) return m[1];
    // 커스텀 도메인은 mall_id를 별도 입력받아야 함
    return null;
  } catch {
    return null;
  }
}

export function buildCafe24AuthorizeUrl(mallId: string, state: string): string | null {
  const cfg = getCafe24EnvConfig();
  if (!cfg.configured) return null;

  const params = new URLSearchParams({
    response_type: "code",
    client_id: cfg.clientId,
    state,
    redirect_uri: cfg.redirectUri,
    scope: CAFE24_DEFAULT_SCOPES,
  });

  return `https://${mallId}.cafe24api.com/api/v2/oauth/authorize?${params.toString()}`;
}

export function cafe24BasicAuthHeader(clientId: string, clientSecret: string): string {
  const raw = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  return `Basic ${raw}`;
}

export interface Cafe24TokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_at?: string;
  refresh_token_expires_at?: string;
  scopes?: string;
  mall_id?: string;
}

export async function exchangeCafe24Code(
  mallId: string,
  code: string
): Promise<Cafe24TokenResponse> {
  const cfg = getCafe24EnvConfig();
  if (!cfg.configured) throw new Error("Cafe24 앱 키가 설정되지 않았습니다.");

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: cfg.redirectUri,
  });

  const res = await fetch(`https://${mallId}.cafe24api.com/api/v2/oauth/token`, {
    method: "POST",
    headers: {
      Authorization: cafe24BasicAuthHeader(cfg.clientId, cfg.clientSecret),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  const json = (await res.json()) as Cafe24TokenResponse & { error?: string; error_description?: string };
  if (!res.ok) {
    throw new Error(json.error_description || json.error || "토큰 발급 실패");
  }
  return json;
}

export async function fetchCafe24Store(mallId: string, accessToken: string): Promise<unknown> {
  const res = await fetch(
    `https://${mallId}.cafe24api.com/api/v2/admin/store?shop_no=1`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "X-Cafe24-Api-Version": CAFE24_API_VERSION,
      },
      cache: "no-store",
    }
  );

  const json = await res.json();
  if (!res.ok) {
    const msg =
      (json as { error?: { message?: string } })?.error?.message ||
      "상점 정보 조회 실패";
    throw new Error(msg);
  }
  return json;
}
