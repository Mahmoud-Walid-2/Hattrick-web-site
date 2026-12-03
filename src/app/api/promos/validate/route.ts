import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const code = String(body?.code ?? "").trim().toUpperCase();
    const subtotal = Number(body?.subtotal ?? 0);

    if (!code) {
      return NextResponse.json({ error: "يرجى إدخال كود الخصم" }, { status: 400 });
    }

    const supabase = getAdminSupabase();
    if (!supabase) {
      // Fallback preview validation when Supabase env is not yet configured
      if (code === "HATTRICK10" && subtotal >= 500) {
        const discount = Math.round(subtotal * 0.1);
        return NextResponse.json({ valid: true, code, discount_amount: discount });
      }
      if (code === "DROP150" && subtotal >= 1200) {
        return NextResponse.json({ valid: true, code, discount_amount: 150 });
      }
      return NextResponse.json({ error: "كود الخصم غير صالح أو لم يبلغ الحد الأدنى" }, { status: 400 });
    }

    const { data: promo, error } = await supabase
      .from("promo_codes")
      .select("*")
      .ilike("code", code)
      .eq("is_active", true)
      .maybeSingle();

    if (error || !promo) {
      return NextResponse.json({ error: "كود الخصم غير صحيح أو منتهي" }, { status: 400 });
    }

    if (promo.expires_at && new Date(promo.expires_at).getTime() < Date.now()) {
      return NextResponse.json({ error: "انتهت صلاحية كود الخصم" }, { status: 400 });
    }

    if (promo.max_uses !== null && promo.used_count >= promo.max_uses) {
      return NextResponse.json({ error: "تم استهلاك الحد الأقصى لهذا الكود" }, { status: 400 });
    }

    if (subtotal < Number(promo.min_order_amount)) {
      return NextResponse.json(
        { error: `الحد الأدنى لتطبيق الكود هو ${promo.min_order_amount} ج.م` },
        { status: 400 }
      );
    }

    const discountAmount =
      promo.discount_type === "percentage"
        ? Math.round((subtotal * Number(promo.discount_value)) / 100)
        : Math.min(Number(promo.discount_value), subtotal);

    return NextResponse.json({
      valid: true,
      code: promo.code,
      discount_amount: discountAmount,
    });
  } catch {
    return NextResponse.json({ error: "تعذر التحقق من كود الخصم" }, { status: 500 });
  }
}
