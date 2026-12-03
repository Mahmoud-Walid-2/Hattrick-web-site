import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server";
import { normalizeEgyptianPhone } from "@/lib/utils/format";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const orderCode = String(body?.order_code ?? "").trim().toUpperCase();
    const rawPhone = String(body?.phone ?? "").trim();

    if (!orderCode || !rawPhone) {
      return NextResponse.json(
        { error: "يرجى إدخال رقم الطلب ورقم الموبايل" },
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

    const { data: order, error } = await supabase
      .from("orders")
      .select("tracking_token, customer_phone")
      .eq("order_code", orderCode)
      .maybeSingle();

    if (error || !order) {
      return NextResponse.json(
        { error: "لم يتم العثور على طلب بهذا الرقم" },
        { status: 404 }
      );
    }

    if (normalizeEgyptianPhone(order.customer_phone) !== normalizeEgyptianPhone(rawPhone)) {
      return NextResponse.json(
        { error: "رقم الموبايل غير مطابق للرقم المسجل في الطلب" },
        { status: 403 }
      );
    }

    return NextResponse.json({ tracking_token: order.tracking_token });
  } catch {
    return NextResponse.json(
      { error: "تعذر البحث عن الطلب" },
      { status: 500 }
    );
  }
}
