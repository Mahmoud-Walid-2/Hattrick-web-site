import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth/admin-session";
import { getAdminSupabase } from "@/lib/supabase/server";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const supabase = getAdminSupabase();
  if (!supabase) return NextResponse.json({ rates: [], configured: false });

  const { data, error } = await supabase.from("shipping_rates").select("*").order("governorate");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ rates: data ?? [], configured: true });
}

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const supabase = getAdminSupabase();
  if (!supabase) return NextResponse.json({ error: "قاعدة البيانات غير مفعلة" }, { status: 503 });

  const body = await req.json();
  const id = String(body?.id ?? "");
  const fee = Number(body?.fee ?? 0);

  if (!id || fee < 0) {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }

  const { error } = await supabase
    .from("shipping_rates")
    .update({
      fee,
      estimated_days: String(body?.estimated_days ?? "2 - 4 أيام عمل"),
      is_active: body?.is_active ?? true,
    })
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
