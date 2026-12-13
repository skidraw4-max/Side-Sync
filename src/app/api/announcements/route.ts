import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isPlatformAdmin } from "@/lib/auth/admin";
import { badRequest, optionalString, readJsonObject, requiredString } from "@/lib/api-guard";

export async function GET() {
  const supabase = await createClient();
  const { data, error } = await (supabase as any)
    .from("announcements")
    .select("id, title, content, category, pinned, created_at")
    .order("pinned", { ascending: false })
    .order("created_at", { ascending: false });

  if (error?.message?.includes("pinned") || error?.message?.includes("category")) {
    const fallback = await (supabase as any)
      .from("announcements")
      .select("id, title, content, created_at")
      .order("created_at", { ascending: false });
    if (fallback.error) {
      return NextResponse.json({ error: fallback.error.message }, { status: 500 });
    }
    const rows = ((fallback.data ?? []) as Array<{
      id: string;
      title: string;
      content: string;
      created_at: string;
    }>).map((r) => ({ ...r, category: "general", pinned: false }));
    return NextResponse.json({ data: rows });
  }

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: data ?? [] });
}

export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!isPlatformAdmin(user) || !user) {
    return NextResponse.json({ error: "권한이 없습니다." }, { status: 403 });
  }

  const raw = await readJsonObject(req);
  if (!raw) return badRequest("요청 본문이 올바르지 않습니다.");

  let parsed: { title: string; content: string; category: string; pinned: boolean };
  try {
    parsed = {
      title: requiredString(raw.title, "제목", 200),
      content: requiredString(raw.content, "내용", 20000),
      category: optionalString(raw.category, "카테고리", 40) || "general",
      pinned: raw.pinned === true,
    };
  } catch (e) {
    return badRequest(e instanceof Error ? e.message : "입력값이 올바르지 않습니다.");
  }
  const body = parsed;

  let { data, error } = await (supabase as any)
    .from("announcements")
    .insert({
      title: body.title,
      content: body.content,
      category: body.category,
      pinned: body.pinned,
      author_id: user.id,
    })
    .select("id")
    .single();

  if (error?.message?.includes("pinned") || error?.message?.includes("category")) {
    const fallbackInsertWithCategory = await (supabase as any)
      .from("announcements")
      .insert({
        title: body.title,
        content: body.content,
        category: body.category,
        author_id: user.id,
      })
      .select("id")
      .single();
    data = fallbackInsertWithCategory.data;
    error = fallbackInsertWithCategory.error;
    if (error?.message?.includes("category")) {
      const fallbackInsertBare = await (supabase as any)
        .from("announcements")
        .insert({
          title: body.title,
          content: body.content,
          author_id: user.id,
        })
        .select("id")
        .single();
      data = fallbackInsertBare.data;
      error = fallbackInsertBare.error;
    }
  }

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data }, { status: 201 });
}
