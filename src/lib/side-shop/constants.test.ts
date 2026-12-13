import { describe, expect, it } from "vitest";
import { isShopHost } from "./constants";
import { buildSiteSlug } from "./site-content";
import { parseCafe24MallId } from "./cafe24";

describe("isShopHost", () => {
  it("shop 도메인과 로컬 shop 호스트를 인식한다 (포트·대소문자 무시)", () => {
    expect(isShopHost("shop.sidesync.io")).toBe(true);
    expect(isShopHost("SHOP.sidesync.io:443")).toBe(true);
    expect(isShopHost("shop.localhost:3000")).toBe(true);
  });

  it("메인 도메인은 아니다", () => {
    expect(isShopHost("sidesync.io")).toBe(false);
    expect(isShopHost("www.sidesync.io")).toBe(false);
    expect(isShopHost("evil-shop.sidesync.io.example.com")).toBe(false);
  });
});

describe("buildSiteSlug", () => {
  it("영문 브랜드는 slug 로, 신청 ID 앞 8자리를 붙인다", () => {
    expect(buildSiteSlug("My Brand!", "12345678-aaaa-bbbb-cccc-ddddeeeeffff")).toBe(
      "my-brand-12345678"
    );
  });

  it("한글만 있으면 shop 접두어를 쓴다", () => {
    expect(buildSiteSlug("아일 스튜디오", "abcdef12-0000-0000-0000-000000000000")).toBe(
      "shop-abcdef12"
    );
  });
});

describe("parseCafe24MallId", () => {
  it("cafe24.com 서브도메인에서 mall id 를 추출한다", () => {
    expect(parseCafe24MallId("https://mymall.cafe24.com/")).toBe("mymall");
  });

  it("커스텀 도메인·잘못된 URL 은 null", () => {
    expect(parseCafe24MallId("https://www.example.com")).toBeNull();
    expect(parseCafe24MallId("not a url")).toBeNull();
  });
});
