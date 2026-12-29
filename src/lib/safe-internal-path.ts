/** 로그인·OAuth 복귀에 쓸 내부 경로만 허용. 외부 URL·프로토콜 상대 경로는 거절 */
export function safeInternalPath(
  path: string | undefined | null,
  fallback = "/projects"
): string {
  if (!path || !path.startsWith("/") || path.startsWith("//")) return fallback;
  return path;
}
