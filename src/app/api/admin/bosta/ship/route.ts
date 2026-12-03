import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth/admin-session";
import { getAdminSupabase } from "@/lib/supabase/server";
import { createBostaDelivery } from "@/lib/bosta/client";

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const supabase = getAdminSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "قاعدة البيانات غير مفعلة" }, { status: 503 });
  }

  try {
    const body = await req.json();
    const orderId = String(body?.order_id ?? "");
    if (!orderId) {
      return NextResponse.json({ error: "معرف الطلب مطلوب" }, { status: 400 });
    }

    const { data: order, error } = await supabase
      .from("orders")
      .select("*, items:order_items(*)")
      .eq("id", orderId)
      .single();

    if (error || !order) {
      return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 });
    }

    if (order.bosta_tracking_number) {
      return NextResponse.json(
        { error: `تم إرسال الطلب لبوسطة مسبقاً (${order.bosta_tracking_number})` },
        { status: 400 }
      );
    }

    const items = Array.isArray(order.items) ? order.items : [];
    const itemsCount = items.reduce(
      (sum: number, item: { quantity?: number }) => sum + Number(item.quantity ?? 1),
      0
    );
    const description = items
      .map((i: { product_name?: string; size?: string; quantity?: number }) =>
        `${i.product_name ?? "منتج"} (${i.size ?? ""}) × ${i.quantity ?? 1}`
      )
      .join(" | ");

    const bosta = await createBostaDelivery({
      orderCode: order.order_code,
      customerName: order.customer_name,
      customerPhone: order.customer_phone,
      governorate: order.governorate,
      address: order.address,
      codAmount: Number(order.total),
      itemsCount,
      description,
    });

    await supabase
      .from("orders")
      .update({
        bosta_tracking_number: bosta.trackingNumber,
        bosta_delivery_id: bosta.deliveryId,
        status: order.status === "pending" ? "preparing" : order.status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", orderId);

    return NextResponse.json({
      ok: true,
      bosta_tracking_number: bosta.trackingNumber,
      bosta_delivery_id: bosta.deliveryId,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "تعذر إنشاء الشحنة على بوسطة";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
