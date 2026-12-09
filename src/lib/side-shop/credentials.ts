import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";

/**
 * Cafe24 디자인 계정 비밀번호 at-rest 보호.
 * SIDE_SHOP_CREDENTIALS_SECRET 이 있으면 평문 저장(개발·미설정 환경).
 */
function getKey(): Buffer | null {
  const secret = process.env.SIDE_SHOP_CREDENTIALS_SECRET?.trim();
  if (!secret) return null;
  return createHash("sha256").update(secret).digest();
}

/** 저장용: enc:v1:<ivHex>:<tagHex>:<cipherHex> 또는 평문 */
export function sealShopSecret(plain: string): string {
  const key = getKey();
  if (!key) return plain;
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `enc:v1:${iv.toString("hex")}:${tag.toString("hex")}:${enc.toString("hex")}`;
}

export function openShopSecret(stored: string | null | undefined): string {
  if (!stored) return "";
  if (!stored.startsWith("enc:v1:")) return stored;
  const key = getKey();
  if (!key) return stored;
  const parts = stored.split(":");
  if (parts.length !== 5) return stored;
  const iv = Buffer.from(parts[2], "hex");
  const tag = Buffer.from(parts[3], "hex");
  const data = Buffer.from(parts[4], "hex");
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}

export function maskSecret(value: string | null | undefined): string {
  if (!value) return "";
  if (value.length <= 2) return "**";
  return `${value.slice(0, 1)}${"*".repeat(Math.min(value.length - 1, 8))}`;
}
