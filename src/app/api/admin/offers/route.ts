import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth/admin-session";
import { getAdminSupabase } from "@/lib/supabase/server";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const supabase = getAdminSupabase();
  if (!supabase) return NextResponse.json({ offers: [], configured: false });

  const { data, error } = await supabase
    .from("flash_offers")
    .select("*")
    .order("ends_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ offers: data ?? [], configured: true });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const supabase = getAdminSupabase();
  if (!supabase) return NextResponse.json({ error: "قاعدة البيانات غير مفعلة" }, { status: 503 });

  const body = await req.json();
  const title = String(body?.title ?? "").trim();
  const hours = Number(body?.hours ?? 24);

  if (!title || hours <= 0) {
    return NextResponse.json({ error: "يرجى إدخال عنوان العرض وعدد الساعات" }, { status: 400 });
  }

  const endsAt = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();

  await supabase.from("flash_offers").update({ is_active: false }).eq("is_active", true);

  const { data, error } = await supabase
    .from("flash_offers")
    .insert({
      title,
      subtitle: String(body?.subtitle ?? ""),
      badge_text: String(body?.badge_text ?? "عرض لفترة محدودة"),
      cta_text: "تسوق العرض الآن",
      cta_href: "#collections",
      ends_at: endsAt,
      is_active: true,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ offer: data }, { status: 201 });
}

export async function DELETE() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const supabase = getAdminSupabase();
  if (!supabase) return NextResponse.json({ error: "قاعدة البيانات غير مفعلة" }, { status: 503 });

  const { error } = await supabase
    .from("flash_offers")
    .update({ is_active: false })
    .eq("is_active", true);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
