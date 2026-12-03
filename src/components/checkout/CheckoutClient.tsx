"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Banknote, CheckCircle2, MapPin, Phone, ShoppingBag, Tag, User } from "lucide-react";
import { ShippingRate } from "@/types/store";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { formatEGP, isValidEgyptianPhone } from "@/lib/utils/format";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export function CheckoutClient({ shippingRates }: { shippingRates: ShippingRate[] }) {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [governorate, setGovernorate] = useState(shippingRates[0]?.governorate ?? "");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discount: number } | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [bostaFee, setBostaFee] = useState<number | null>(null);
  const [bostaFeeLoading, setBostaFeeLoading] = useState(false);

  const selectedRate = useMemo(
    () => shippingRates.find((r) => r.governorate === governorate) ?? shippingRates[0],
    [shippingRates, governorate]
  );

  useEffect(() => {
    if (!governorate) return;
    let active = true;
    setBostaFeeLoading(true);
    fetch("/api/shipping/bosta-quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ governorate, subtotal }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (!active) return;
        setBostaFee(typeof d?.fee === "number" ? d.fee : null);
      })
      .catch(() => {
        if (active) setBostaFee(null);
      })
      .finally(() => {
        if (active) setBostaFeeLoading(false);
      });
    return () => {
      active = false;
    };
  }, [governorate, subtotal]);

  const shippingFee = bostaFee ?? selectedRate?.fee ?? 0;
  const discount = appliedPromo?.discount ?? 0;
  const total = Math.max(subtotal - discount, 0) + shippingFee;

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;
    setPromoLoading(true);
    try {
      const res = await fetch("/api/promos/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promoInput.trim(), subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "كود الخصم غير صالح", "error");
        setAppliedPromo(null);
      } else {
        setAppliedPromo({ code: data.code, discount: data.discount_amount });
        showToast(`تم تطبيق كود الخصم ${data.code}`);
      }
    } catch {
      showToast("تعذر التحقق من الكود", "error");
    } finally {
      setPromoLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (items.length === 0) {
      setFormError("سلة التسوق فارغة");
      return;
    }
    if (name.trim().length < 3) {
      setFormError("يرجى كتابة الاسم الثلاثي على الأقل");
      return;
    }
    if (!isValidEgyptianPhone(phone)) {
      setFormError("يرجى إدخال رقم موبايل مصري صحيح يبدأ بـ 010 أو 011 أو 012 أو 015");
      return;
    }
    if (address.trim().length < 10) {
      setFormError("يرجى كتابة العنوان بالتفصيل (الشارع، رقم العقار، علامة مميزة)");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: name.trim(),
          customer_phone: phone.trim(),
          governorate,
          address: address.trim(),
          notes: notes.trim(),
          promo_code: appliedPromo?.code ?? null,
          items: items.map((i) => ({ variant_id: i.variant_id, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "تعذر إتمام الطلب");
        setSubmitting(false);
        return;
      }

      clearCart();
      showToast("تم تسجيل طلبك بنجاح!");
      router.push(`/track/${data.tracking_token}?created=1`);
    } catch {
      setFormError("حدث خطأ في الاتصال. حاول مرة أخرى.");
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <ShoppingBag className="w-14 h-14 mx-auto text-on-surface-muted opacity-60" />
        <h1 className="font-headline font-bold text-2xl text-on-surface">سلة التسوق فارغة</h1>
        <p className="text-sm text-on-surface-muted">أضف منتجاتك أولاً لتتمكن من إتمام الطلب.</p>
        <Link href="/" className="inline-block pt-2">
          <Button>العودة للتسوق</Button>
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Right Column: Customer & Shipping Form */}
      <div className="lg:col-span-7 space-y-6">
        <div className="p-6 rounded-2xl bg-surface-container border border-outline-variant space-y-5">
          <div className="flex items-center justify-between">
            <h1 className="font-headline font-bold text-xl sm:text-2xl text-on-surface">
              بيانات الشحن والتوصيل
            </h1>
            <Badge variant="outline">طلب سريع بدون تسجيل</Badge>
          </div>

          {formError && (
            <div className="p-3.5 rounded-xl bg-error-container text-on-error-container text-sm font-medium">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-headline font-bold text-on-surface flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-lime-text" />
                <span>الاسم بالكامل</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: أحمد محمد علي"
                className="w-full h-11 px-3.5 rounded-xl bg-surface-high border border-outline-variant focus:border-brand-lime outline-none text-sm text-on-surface"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-headline font-bold text-on-surface flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-lime-text" />
                <span>رقم الموبايل</span>
              </label>
              <input
                type="tel"
                required
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01012345678"
                className="w-full h-11 px-3.5 rounded-xl bg-surface-high border border-outline-variant focus:border-brand-lime outline-none text-sm font-mono text-on-surface text-right"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-headline font-bold text-on-surface flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-lime-text" />
                <span>المحافظة</span>
              </label>
              <select
                value={governorate}
                onChange={(e) => setGovernorate(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-surface-high border border-outline-variant focus:border-brand-lime outline-none text-sm text-on-surface"
              >
                {shippingRates.map((r) => (
                  <option key={r.id} value={r.governorate}>
                    {r.governorate}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-headline font-bold text-on-surface">مدة التوصيل المتوقعة</label>
              <div className="h-11 px-3.5 rounded-xl bg-surface-low border border-outline-variant flex items-center text-sm text-on-surface-muted">
                {selectedRate?.estimated_days ?? "2 - 4 أيام عمل"}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-headline font-bold text-on-surface">العنوان بالتفصيل</label>
            <textarea
              required
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="الحي / الشارع / رقم العمارة / الدور / أقرب علامة مميزة"
              className="w-full p-3.5 rounded-xl bg-surface-high border border-outline-variant focus:border-brand-lime outline-none text-sm text-on-surface resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-headline font-bold text-on-surface">ملاحظات إضافية (اختياري)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مواعيد مفضلة للتواصل أو التوصيل"
              className="w-full h-11 px-3.5 rounded-xl bg-surface-high border border-outline-variant focus:border-brand-lime outline-none text-sm text-on-surface"
            />
          </div>
        </div>

        {/* Payment Method */}
        <div className="p-5 rounded-2xl bg-surface-container border border-brand-lime/50 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-lime text-on-brand-lime flex items-center justify-center shrink-0">
              <Banknote className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-headline font-bold text-sm text-on-surface">الدفع عند الاستلام (COD)</h2>
              <p className="text-xs text-on-surface-muted mt-0.5">ادفع كاش لمندوب الشحن بعد معاينة الطلب.</p>
            </div>
          </div>
          <CheckCircle2 className="w-5 h-5 text-lime-text shrink-0" />
        </div>
      </div>

      {/* Left Column: Summary & Promo */}
      <div className="lg:col-span-5 space-y-5">
        <div className="p-6 rounded-2xl bg-surface-container border border-outline-variant space-y-5 sticky top-20">
          <h2 className="font-headline font-bold text-lg text-on-surface">ملخص الطلب</h2>

          <div className="space-y-3 max-h-64 overflow-y-auto pl-1">
            {items.map((item) => (
              <div key={item.variant_id} className="flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-12 h-12 rounded-lg object-cover bg-surface-high shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-headline font-bold text-on-surface truncate">{item.name}</p>
                    <p className="text-xs text-on-surface-muted">
                      {item.size} • {item.color_name} × {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-mono font-bold text-on-surface tabular-nums shrink-0">
                  {formatEGP(item.unit_price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Promo Code */}
          <div className="pt-4 border-t border-outline-variant space-y-2">
            <label className="text-xs font-headline font-bold text-on-surface flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-lime-text" />
              <span>كود الخصم</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                dir="ltr"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="أدخل كود الخصم"
                className="flex-1 h-10 px-3 rounded-xl bg-surface-high border border-outline-variant focus:border-brand-lime outline-none font-mono text-sm uppercase text-on-surface"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                loading={promoLoading}
                onClick={handleApplyPromo}
                className="h-10 px-4"
              >
                تطبيق
              </Button>
            </div>
          </div>

          <div className="pt-4 border-t border-outline-variant space-y-2.5 text-sm">
            <div className="flex justify-between text-on-surface-muted">
              <span>الإجمالي الفرعي</span>
              <span className="font-mono tabular-nums">{formatEGP(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-lime-text font-medium">
                <span>الخصم ({appliedPromo?.code})</span>
                <span className="font-mono tabular-nums">-{formatEGP(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-on-surface-muted">
              <span>
                الشحن ({governorate}) {bostaFee !== null && bostaFee > 0 ? "• بوسطة" : ""}
              </span>
              <span className="font-mono tabular-nums">
                {bostaFeeLoading
                  ? "..."
                  : shippingFee === 0
                  ? "شحن مجاني"
                  : formatEGP(shippingFee)}
              </span>
            </div>
            <div className="pt-3 border-t border-outline-variant flex justify-between items-baseline">
              <span className="font-headline font-bold text-base text-on-surface">الإجمالي النهائي</span>
              <span className="font-mono font-bold text-2xl text-lime-text tabular-nums">
                {formatEGP(total)}
              </span>
            </div>
          </div>

          <Button type="submit" size="lg" fullWidth loading={submitting}>
            تأكيد الطلب الآن
          </Button>
        </div>
      </div>
    </form>
  );
}
