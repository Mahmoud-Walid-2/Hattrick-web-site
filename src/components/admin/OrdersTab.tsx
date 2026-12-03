"use client";

import { useEffect, useState } from "react";
import { RefreshCw, Truck } from "lucide-react";
import { ORDER_STATUS_MAP } from "@/lib/constants/order-status";
import { formatEGP } from "@/lib/utils/format";
import { OrderStatus, PrivateOrderDetails } from "@/types/order";
import { useToast } from "@/context/ToastContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface AdminOrder extends PrivateOrderDetails {
  id: string;
}

export function OrdersTab() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [shippingId, setShippingId] = useState<string | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/orders");
      const data = await res.json();
      setOrders(data.orders ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (id: string, status: OrderStatus) => {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
      showToast("تم تحديث حالة الطلب");
    } else {
      showToast("تعذر تحديث الحالة", "error");
    }
  };

  const sendToBosta = async (orderId: string) => {
    setShippingId(orderId);
    try {
      const res = await fetch("/api/admin/bosta/ship", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_id: orderId }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "تعذر إرسال الشحنة لبوسطة", "error");
      } else {
        showToast(`تم إنشاء بوليصة بوسطة: ${data.bosta_tracking_number}`);
        loadOrders();
      }
    } finally {
      setShippingId(null);
    }
  };

  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { key: "all", label: "الكل" },
            { key: "pending", label: "تم الاستلام" },
            { key: "preparing", label: "قيد التجهيز" },
            { key: "shipped", label: "خرج للتوصيل" },
            { key: "delivered", label: "تم التوصيل" },
            { key: "cancelled", label: "ملغي" },
          ].map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-headline font-bold cursor-pointer transition-colors ${
                filter === f.key
                  ? "bg-brand-lime text-on-brand-lime"
                  : "bg-surface-container border border-outline-variant text-on-surface-muted hover:text-on-surface"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={loadOrders}
          className="inline-flex items-center gap-1.5 text-xs font-headline font-bold text-lime-text cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>تحديث</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="p-10 rounded-2xl bg-surface-container border border-outline-variant text-center text-sm text-on-surface-muted">
          {loading ? "جاري تحميل الطلبات..." : "لا توجد طلبات مطابقة حالياً."}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <div
              key={order.id}
              className="p-5 rounded-2xl bg-surface-container border border-outline-variant space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-outline-variant">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-base text-on-surface">{order.order_code}</span>
                  <Badge variant={order.status === "cancelled" ? "error" : "lime"}>
                    {ORDER_STATUS_MAP[order.status].label}
                  </Badge>
                  {order.bosta_tracking_number && (
                    <Badge variant="outline">بوسطة: {order.bosta_tracking_number}</Badge>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {!order.bosta_tracking_number && order.status !== "cancelled" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      loading={shippingId === order.id}
                      onClick={() => sendToBosta(order.id)}
                    >
                      <Truck className="w-3.5 h-3.5 text-lime-text" />
                      <span>إرسال لبوسطة</span>
                    </Button>
                  )}
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value as OrderStatus)}
                    className="h-9 px-3 rounded-lg bg-surface-high border border-outline-variant text-xs font-headline font-bold text-on-surface outline-none"
                  >
                  <option value="pending">تم استلام الطلب</option>
                  <option value="preparing">قيد التجهيز</option>
                  <option value="shipped">خرج للتوصيل</option>
                    <option value="delivered">تم التوصيل</option>
                    <option value="cancelled">ملغي</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-on-surface-muted">العميل: </span>
                  <strong className="text-on-surface">{order.customer_name}</strong>
                </div>
                <div>
                  <span className="text-on-surface-muted">الموبايل: </span>
                  <strong className="font-mono text-on-surface">{order.customer_phone}</strong>
                </div>
                <div>
                  <span className="text-on-surface-muted">الإجمالي: </span>
                  <strong className="font-mono text-lime-text">{formatEGP(order.total)}</strong>
                </div>
                <div className="sm:col-span-3">
                  <span className="text-on-surface-muted">العنوان ({order.governorate}): </span>
                  <span className="text-on-surface">{order.address}</span>
                </div>
              </div>

              {order.items && order.items.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {order.items.map((item) => (
                    <span
                      key={item.id}
                      className="px-2.5 py-1 rounded-lg bg-surface-high border border-outline-variant text-xs text-on-surface"
                    >
                      {item.product_name} ({item.size} - {item.color_name}) × {item.quantity}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
