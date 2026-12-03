import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server";
import { normalizeEgyptianPhone } from "@/lib/utils/format";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const token = String(body?.tracking_token ?? "").trim();
    const rawPhone = String(body?.phone ?? "").trim();

    if (!token || !rawPhone) {
      return NextResponse.json(
        { error: "يرجى إدخال رقم الموبايل للتحقق" },
        { status: 400 }
      );
    }

    const supabase = getAdminSupabase();
    if (!supabase) {
      return NextResponse.json(
        { error: "قاعدة البيانات غير مفعلة" },
        { status: 503 }
      );
    }

    const normalizedInput = normalizeEgyptianPhone(rawPhone);

    const { data: order, error } = await supabase
      .from("orders")
      .select("*, items:order_items(*)")
      .eq("tracking_token", token)
      .maybeSingle();

    if (error || !order) {
      return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 });
    }

    if (normalizeEgyptianPhone(order.customer_phone) !== normalizedInput) {
      return NextResponse.json(
        { error: "رقم الموبايل غير مطابق للرقم المسجل في الطلب" },
        { status: 403 }
      );
    }

    return NextResponse.json({ order });
  } catch {
    return NextResponse.json({ error: "تعذر التحقق من الطلب" }, { status: 500 });
  }
}
