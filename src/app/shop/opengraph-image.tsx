import { ImageResponse } from "next/og";
import { SHOP_COLOR_PRESETS } from "@/lib/side-shop/presets";

export const alt = "Side Shop — Company home pages for Cafe24, built from Color, Font and UI";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Side Shop 공유 이미지.
 * OG 렌더러 기본 폰트에는 한글 글리프가 없어 영문 + 실제 색상 프리셋 팔레트로 구성합니다.
 */
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "#0F1A2A",
          color: "#F3F5F8",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: "#356AE6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
              fontWeight: 800,
              color: "#fff",
            }}
          >
            SS
          </div>
          <span style={{ fontSize: 30, fontWeight: 700 }}>Side-Sync</span>
          <span style={{ fontSize: 24, color: "#94A3B8" }}>/ shop.sidesync.io</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 96, fontWeight: 800, letterSpacing: "-0.03em" }}>Side Shop</div>
          <div style={{ fontSize: 38, fontWeight: 600, color: "#CBD5E1", lineHeight: 1.3 }}>
            Company home pages for your Cafe24 store.
          </div>
          <div style={{ fontSize: 30, color: "#8EB4FF", fontWeight: 600 }}>
            Pick Color · Font · UI — preview the combination first.
          </div>
        </div>

        <div style={{ display: "flex", gap: 16 }}>
          {SHOP_COLOR_PRESETS.map((p) => (
            <div
              key={p.id}
              style={{
                display: "flex",
                gap: 0,
                borderRadius: 16,
                overflow: "hidden",
                border: `2px solid ${p.border}`,
              }}
            >
              {[p.bg, p.surface, p.primary].map((c) => (
                <div key={c} style={{ width: 72, height: 48, background: c }} />
              ))}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
