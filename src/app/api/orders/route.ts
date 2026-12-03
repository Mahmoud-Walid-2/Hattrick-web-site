import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server";
import { calculateBostaShippingFee } from "@/lib/bosta/client";
import { isValidEgyptianPhone, normalizeEgyptianPhone } from "@/lib/utils/format";
import { CreateOrderPayload } from "@/types/order";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as CreateOrderPayload;

    const name = String(body.customer_name ?? "").trim();
    const rawPhone = String(body.customer_phone ?? "").trim();
    const governorate = String(body.governorate ?? "").trim();
    const address = String(body.address ?? "").trim();
    const notes = String(body.notes ?? "").trim();
    const promoCode = body.promo_code ? String(body.promo_code).trim() : null;
    const items = Array.isArray(body.items) ? body.items : [];

    if (name.length < 3) {
      return NextResponse.json({ error: "يرجى إدخال الاسم بالكامل" }, { status: 400 });
    }

    if (!isValidEgyptianPhone(rawPhone)) {
      return NextResponse.json(
        { error: "يرجى إدخال رقم موبايل مصري صحيح (مثال: 01012345678)" },
        { status: 400 }
      );
    }

    if (!governorate) {
      return NextResponse.json({ error: "يرجى اختيار المحافظة" }, { status: 400 });
    }

    if (address.length < 10) {
      return NextResponse.json({ error: "يرجى إدخال العنوان بالتفصيل" }, { status: 400 });
    }

    if (items.length === 0) {
      return NextResponse.json({ error: "سلة التسوق فارغة" }, { status: 400 });
    }

    const supabase = getAdminSupabase();
    if (!supabase) {
      return NextResponse.json(
        { error: "قاعدة البيانات غير مفعلة بعد. يرجى ضبط مفاتيح Supabase في .env.local" },
        { status: 503 }
      );
    }

    const normalizedPhone = normalizeEgyptianPhone(rawPhone);
    const { data: settings } = await supabase
      .from("store_settings")
      .select("shipping_mode")
      .eq("id", "default")
      .maybeSingle();

    const useBostaLive = settings?.shipping_mode !== "manual_rates";
    const liveBostaFee = useBostaLive
      ? await calculateBostaShippingFee(governorate, 1000)
      : null;

    const { data, error } = await supabase.rpc("create_cod_order", {
      p_customer_name: name,
      p_customer_phone: normalizedPhone,
      p_governorate: governorate,
      p_address: address,
      p_notes: notes,
      p_promo_code: promoCode,
      p_items: items,
      p_shipping_fee: liveBostaFee,
    });

    if (error) {
      return NextResponse.json(
        { error: error.message || "تعذر إنشاء الطلب" },
        { status: 400 }
      );
    }

    return NextResponse.json(data, { status: 201 });
  } catch {
    return NextResponse.json({ error: "حدث خطأ غير متوقع أثناء إتمام الطلب" }, { status: 500 });
  }
}
