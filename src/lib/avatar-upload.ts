/** avatars 버킷 정책과 동일 (5MB, png/jpeg/webp/gif) */
export const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
export const AVATAR_ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"] as const;

/** 업로드 가능하면 null, 아니면 사용자에게 보여줄 오류 메시지 */
export function validateAvatarFile(file: File): string | null {
  if (!(AVATAR_ALLOWED_TYPES as readonly string[]).includes(file.type)) {
    return "PNG, JPG, WEBP, GIF 형식의 이미지만 업로드할 수 있어요.";
  }
  if (file.size > AVATAR_MAX_BYTES) {
    return "이미지 크기는 5MB 이하여야 해요.";
  }
  return null;
}
