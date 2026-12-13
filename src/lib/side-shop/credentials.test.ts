import { afterEach, describe, expect, it } from "vitest";
import { openShopSecret, sealShopSecret } from "./credentials";

const ORIGINAL = process.env.SIDE_SHOP_CREDENTIALS_SECRET;

afterEach(() => {
  if (ORIGINAL === undefined) delete process.env.SIDE_SHOP_CREDENTIALS_SECRET;
  else process.env.SIDE_SHOP_CREDENTIALS_SECRET = ORIGINAL;
});

describe("shop credentials", () => {
  it("시크릿이 있으면 암호화하고 복호화하면 원문이 나온다", () => {
    process.env.SIDE_SHOP_CREDENTIALS_SECRET = "test-secret";
    const sealed = sealShopSecret("p@ssw0rd!");
    expect(sealed.startsWith("enc:v1:")).toBe(true);
    expect(sealed).not.toContain("p@ssw0rd!");
    expect(openShopSecret(sealed)).toBe("p@ssw0rd!");
  });

  it("같은 값이라도 매번 다른 암호문(IV)을 만든다", () => {
    process.env.SIDE_SHOP_CREDENTIALS_SECRET = "test-secret";
    expect(sealShopSecret("same")).not.toBe(sealShopSecret("same"));
  });

  it("비어 있는 값은 빈 문자열", () => {
    expect(openShopSecret(null)).toBe("");
    expect(openShopSecret(undefined)).toBe("");
  });

  it("다른 시크릿으로는 복호화에 실패한다", () => {
    process.env.SIDE_SHOP_CREDENTIALS_SECRET = "secret-a";
    const sealed = sealShopSecret("hello");
    process.env.SIDE_SHOP_CREDENTIALS_SECRET = "secret-b";
    expect(() => openShopSecret(sealed)).toThrow();
  });
});
