import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { SHOP_ASSETS_BUCKET } from "@/lib/side-shop/storage";

/** shop-assets 버킷 보장 (로고·히어로 업로드용, public) */
export async function POST() {
  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Service role not configured" }, { status: 500 });
  }

  try {
    const { error } = await supabase.storage.createBucket(SHOP_ASSETS_BUCKET, {
      public: true,
      fileSizeLimit: "5MB",
      allowedMimeTypes: ["image/png", "image/jpeg", "image/webp", "image/svg+xml"],
    });

    if (error) {
      const msg = error.message?.toLowerCase() ?? "";
      if (msg.includes("already exists") || msg.includes("duplicate")) {
        return NextResponse.json({ ok: true, created: false });
      }
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, created: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create bucket";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
