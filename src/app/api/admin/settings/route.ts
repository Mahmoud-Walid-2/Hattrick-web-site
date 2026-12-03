import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth/admin-session";
import { getAdminSupabase } from "@/lib/supabase/server";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const supabase = getAdminSupabase();
  if (!supabase) {
    return NextResponse.json({
      settings: { shipping_mode: "bosta_live", free_shipping_threshold: 0 },
    });
  }

  const { data } = await supabase
    .from("store_settings")
    .select("*")
    .eq("id", "default")
    .maybeSingle();

  return NextResponse.json({
    settings: data ?? { shipping_mode: "bosta_live", free_shipping_threshold: 0 },
  });
}

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const supabase = getAdminSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "قاعدة البيانات غير مفعلة" }, { status: 503 });
  }

  const body = await req.json();
  const shippingMode =
    body?.shipping_mode === "manual_rates" ? "manual_rates" : "bosta_live";
  const threshold = Math.max(0, Number(body?.free_shipping_threshold ?? 0));

  const { error } = await supabase.from("store_settings").upsert({
    id: "default",
    shipping_mode: shippingMode,
    free_shipping_threshold: threshold,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
