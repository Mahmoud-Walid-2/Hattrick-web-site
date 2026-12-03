"use client";

import { useState } from "react";
import { Check, Copy, Lock, MapPin, PackageCheck, Phone, Unlock } from "lucide-react";
import { PrivateOrderDetails, PublicOrderSummary } from "@/types/order";
import { formatEGP } from "@/lib/utils/format";
import { ORDER_STATUS_MAP } from "@/lib/constants/order-status";
import { useToast } from "@/context/ToastContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { OrderTimeline } from "./OrderTimeline";

export function TrackingClientView({
  summary,
  justCreated,
}: {
  summary: PublicOrderSummary;
  justCreated?: boolean;
}) {
  const { showToast } = useToast();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [privateOrder, setPrivateOrder] = useState<PrivateOrderDetails | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      showToast("تم نسخ رابط متابعة الطلب");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast("تعذر نسخ الرابط", "error");
    }
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tracking_token: summary.tracking_token,
          phone: phone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "رقم الموبايل غير مطابق", "error");
      } else {
        setPrivateOrder(data.order);
        showToast("تم فتح التفاصيل الخاصة للطلب");
      }
    } catch {
      showToast("حدث خطأ أثناء التحقق", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      {justCreated && (
        <div className="p-5 rounded-2xl bg-brand-lime/15 border border-brand-lime flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <PackageCheck className="w-6 h-6 text-lime-text shrink-0 mt-0.5" />
            <div>
              <h2 className="font-headline font-bold text-base text-on-surface">
                تم استلام طلبك بنجاح!
              </h2>
              <p className="text-xs text-on-surface-muted mt-1">
                احتفظ بهذا الرابط لمتابعة حالة الشحنة في أي وقت.
              </p>
            </div>
          </div>
          <Button type="button" size="sm" variant="secondary" onClick={handleCopyLink}>
            {copied ? <Check className="w-4 h-4 text-lime-text" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? "تم النسخ" : "نسخ رابط المتابعة"}</span>
          </Button>
        </div>
      )}

      {/* Public Summary Card */}
      <div className="p-6 rounded-2xl bg-surface-container border border-outline-variant space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-outline-variant">
          <div>
            <p className="text-xs text-on-surface-muted">رقم الطلب</p>
            <h1 className="font-mono font-bold text-2xl text-on-surface mt-0.5">
              {summary.order_code}
            </h1>
            {summary.bosta_tracking_number && (
              <p className="text-xs text-lime-text font-mono mt-1">
                بوليصة بوسطة: {summary.bosta_tracking_number}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Badge variant={summary.status === "cancelled" ? "error" : "lime"}>
              {ORDER_STATUS_MAP[summary.status].label}
            </Badge>
            <Button type="button" size="sm" variant="outline" onClick={handleCopyLink}>
              <Copy className="w-3.5 h-3.5" />
              <span>نسخ الرابط</span>
            </Button>
          </div>
        </div>

        <OrderTimeline status={summary.status} />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-sm">
          <div className="p-3.5 rounded-xl bg-surface-high border border-outline-variant">
            <span className="text-xs text-on-surface-muted block">المحافظة</span>
            <span className="font-headline font-bold text-on-surface mt-1 inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-lime-text" />
              {summary.governorate}
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-surface-high border border-outline-variant">
            <span className="text-xs text-on-surface-muted block">الإجمالي المطلوب</span>
            <span className="font-mono font-bold text-lg text-lime-text mt-0.5 block tabular-nums">
              {formatEGP(summary.total)}
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-surface-high border border-outline-variant">
            <span className="text-xs text-on-surface-muted block">طريقة الدفع</span>
            <span className="font-headline font-bold text-on-surface mt-1 block">
              الدفع عند الاستلام (COD)
            </span>
          </div>
        </div>
      </div>

      {/* Private Phone-Gated Details */}
      {!privateOrder ? (
        <form
          onSubmit={handleUnlock}
          className="p-6 rounded-2xl bg-surface-container border border-outline-variant space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-lime-text" />
            <h2 className="font-headline font-bold text-lg text-on-surface">
              التفاصيل الخاصة للطلب
            </h2>
          </div>
          <p className="text-sm text-on-surface-muted">
            لحماية خصوصيتك، أدخل رقم الموبايل الذي استخدمته عند إتمام الطلب لعرض العنوان وتفاصيل المنتجات.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Phone className="w-4 h-4 text-on-surface-muted absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                dir="ltr"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01012345678"
                className="w-full h-11 pr-10 pl-4 rounded-xl bg-surface-high border border-outline-variant focus:border-brand-lime outline-none font-mono text-sm text-on-surface text-right"
              />
            </div>
            <Button type="submit" loading={loading}>
              <Unlock className="w-4 h-4" />
              <span>عرض التفاصيل الخاصة</span>
            </Button>
          </div>
        </form>
      ) : (
        <div className="p-6 rounded-2xl bg-surface-container border border-brand-lime/40 space-y-5 animate-panel-in">
          <div className="flex items-center gap-2 text-lime-text font-headline font-bold text-base">
            <Unlock className="w-5 h-5" />
            <span>التفاصيل الخاصة للطلب</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-xs text-on-surface-muted">اسم العميل</span>
              <p className="font-headline font-bold text-on-surface mt-0.5">{privateOrder.customer_name}</p>
            </div>
            <div>
              <span className="text-xs text-on-surface-muted">رقم الموبايل</span>
              <p className="font-mono font-bold text-on-surface mt-0.5">{privateOrder.customer_phone}</p>
            </div>
            <div className="sm:col-span-2">
              <span className="text-xs text-on-surface-muted">العنوان بالتفصيل</span>
              <p className="text-on-surface mt-0.5">{privateOrder.address}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-outline-variant space-y-3">
            <h3 className="font-headline font-bold text-sm text-on-surface">القطع المطلوبة</h3>
            {privateOrder.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 rounded-xl bg-surface-high border border-outline-variant text-sm"
              >
                <div>
                  <p className="font-headline font-bold text-on-surface">{item.product_name}</p>
                  <p className="text-xs text-on-surface-muted">
                    المقاس: {item.size} • اللون: {item.color_name} • الكمية: {item.quantity}
                  </p>
                </div>
                <span className="font-mono font-bold text-lime-text tabular-nums">
                  {formatEGP(item.line_total)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
