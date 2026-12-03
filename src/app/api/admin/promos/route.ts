import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth/admin-session";
import { getAdminSupabase } from "@/lib/supabase/server";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const supabase = getAdminSupabase();
  if (!supabase) return NextResponse.json({ promos: [], configured: false });

  const { data, error } = await supabase.from("promo_codes").select("*").order("code");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ promos: data ?? [], configured: true });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const supabase = getAdminSupabase();
  if (!supabase) return NextResponse.json({ error: "قاعدة البيانات غير مفعلة" }, { status: 503 });

  const body = await req.json();
  const code = String(body?.code ?? "").trim().toUpperCase();
  const discountValue = Number(body?.discount_value ?? 0);

  if (!code || discountValue <= 0) {
    return NextResponse.json({ error: "أدخل كود وقيمة خصم صحيحة" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("promo_codes")
    .insert({
      code,
      discount_type: body?.discount_type === "fixed" ? "fixed" : "percentage",
      discount_value: discountValue,
      min_order_amount: Number(body?.min_order_amount ?? 0),
      is_active: true,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ promo: data }, { status: 201 });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const supabase = getAdminSupabase();
  if (!supabase) return NextResponse.json({ error: "قاعدة البيانات غير مفعلة" }, { status: 503 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "معرف الكود مطلوب" }, { status: 400 });

  const { error } = await supabase.from("promo_codes").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
