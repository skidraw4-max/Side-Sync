import { describe, expect, it } from "vitest";
import { AVATAR_MAX_BYTES, validateAvatarFile } from "./avatar-upload";

const file = (type: string, size: number) => ({ type, size }) as File;

describe("validateAvatarFile", () => {
  it("허용 형식·용량이면 null", () => {
    expect(validateAvatarFile(file("image/png", 1024))).toBeNull();
    expect(validateAvatarFile(file("image/webp", AVATAR_MAX_BYTES))).toBeNull();
  });

  it("허용되지 않은 형식(svg 등)은 거부", () => {
    expect(validateAvatarFile(file("image/svg+xml", 10))).not.toBeNull();
    expect(validateAvatarFile(file("application/pdf", 10))).not.toBeNull();
  });

  it("5MB 초과는 거부", () => {
    expect(validateAvatarFile(file("image/jpeg", AVATAR_MAX_BYTES + 1))).not.toBeNull();
  });
});
