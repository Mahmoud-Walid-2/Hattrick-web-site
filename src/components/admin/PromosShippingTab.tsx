"use client";

import { useEffect, useState } from "react";
import { Clock, Percent, Trash2, Truck } from "lucide-react";
import { PromoCode, ShippingRate } from "@/types/store";
import { useToast } from "@/context/ToastContext";
import { Button } from "@/components/ui/Button";

export function PromosShippingTab() {
  const { showToast } = useToast();
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [rates, setRates] = useState<ShippingRate[]>([]);

  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">("percentage");
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrder, setMinOrder] = useState("500");

  const [offerTitle, setOfferTitle] = useState("");
  const [offerHours, setOfferHours] = useState("48");

  const [shippingMode, setShippingMode] = useState<"bosta_live" | "manual_rates">("bosta_live");
  const [freeThreshold, setFreeThreshold] = useState("0");
  const [savingSettings, setSavingSettings] = useState(false);

  const loadAll = async () => {
    const [pRes, sRes, stRes] = await Promise.all([
      fetch("/api/admin/promos"),
      fetch("/api/admin/shipping"),
      fetch("/api/admin/settings"),
    ]);
    const pData = await pRes.json();
    const sData = await sRes.json();
    const stData = await stRes.json();
    setPromos(pData.promos ?? []);
    setRates(sData.rates ?? []);
    if (stData.settings) {
      setShippingMode(stData.settings.shipping_mode === "manual_rates" ? "manual_rates" : "bosta_live");
      setFreeThreshold(String(stData.settings.free_shipping_threshold ?? 0));
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const createPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/promos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        discount_type: discountType,
        discount_value: Number(discountValue),
        min_order_amount: Number(minOrder),
      }),
    });
    if (res.ok) {
      showToast("تم إضافة كود الخصم");
      setCode("");
      loadAll();
    } else {
      showToast("تعذر إضافة الكود", "error");
    }
  };

  const deletePromo = async (id: string) => {
    const res = await fetch(`/api/admin/promos?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setPromos((prev) => prev.filter((p) => p.id !== id));
      showToast("تم حذف الكود");
    }
  };

  const updateShippingFee = async (id: string, fee: number, estimated_days: string) => {
    const res = await fetch("/api/admin/shipping", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, fee, estimated_days }),
    });
    if (res.ok) showToast("تم تحديث سعر الشحن");
  };

  const saveShippingSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shipping_mode: shippingMode,
          free_shipping_threshold: Number(freeThreshold || 0),
        }),
      });
      if (res.ok) showToast("تم حفظ إعدادات الشحن");
      else showToast("تعذر حفظ الإعدادات", "error");
    } finally {
      setSavingSettings(false);
    }
  };

  const launchOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: offerTitle, hours: Number(offerHours) }),
    });
    if (res.ok) {
      showToast("تم تفعيل العرض والعداد التنازلي");
      setOfferTitle("");
    }
  };

  const stopOffers = async () => {
    const res = await fetch("/api/admin/offers", { method: "DELETE" });
    if (res.ok) showToast("تم إيقاف العرض والعداد التنازلي");
  };

  return (
    <div className="space-y-8">
      {/* Flash Offer Countdown */}
      <form
        onSubmit={launchOffer}
        className="p-5 rounded-2xl bg-surface-container border border-outline-variant space-y-4"
      >
        <h2 className="font-headline font-bold text-base text-on-surface flex items-center gap-2">
          <Clock className="w-4 h-4 text-lime-text" />
          <span>تحديث العرض والعداد التنازلي بالصفحة الرئيسية</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            required
            value={offerTitle}
            onChange={(e) => setOfferTitle(e.target.value)}
            placeholder="عنوان العرض الجديد"
            className="h-10 px-3 rounded-xl bg-surface-high border border-outline-variant text-sm text-on-surface outline-none"
          />
          <input
            required
            type="number"
            value={offerHours}
            onChange={(e) => setOfferHours(e.target.value)}
            placeholder="المدة بالساعات (مثال: 48)"
            className="h-10 px-3 rounded-xl bg-surface-high border border-outline-variant text-sm font-mono text-on-surface outline-none"
          />
          <div className="flex gap-2">
            <Button type="submit" className="flex-1">تفعيل العرض الآن</Button>
            <Button type="button" variant="destructive" onClick={stopOffers}>إيقاف العرض</Button>
          </div>
        </div>
      </form>

      {/* Promo Codes */}
      <div className="p-5 rounded-2xl bg-surface-container border border-outline-variant space-y-4">
        <h2 className="font-headline font-bold text-base text-on-surface flex items-center gap-2">
          <Percent className="w-4 h-4 text-lime-text" />
          <span>أكواد الخصم</span>
        </h2>

        <form onSubmit={createPromo} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <input
            required
            dir="ltr"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="CODE20"
            className="h-10 px-3 rounded-xl bg-surface-high border border-outline-variant font-mono text-sm uppercase text-on-surface outline-none"
          />
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value as "percentage" | "fixed")}
            className="h-10 px-3 rounded-xl bg-surface-high border border-outline-variant text-sm text-on-surface outline-none"
          >
            <option value="percentage">نسبة مئوية (%)</option>
            <option value="fixed">مبلغ ثابت (ج.م)</option>
          </select>
          <input
            required
            type="number"
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            placeholder="القيمة"
            className="h-10 px-3 rounded-xl bg-surface-high border border-outline-variant font-mono text-sm text-on-surface outline-none"
          />
          <input
            type="number"
            value={minOrder}
            onChange={(e) => setMinOrder(e.target.value)}
            placeholder="الحد الأدنى"
            className="h-10 px-3 rounded-xl bg-surface-high border border-outline-variant font-mono text-sm text-on-surface outline-none"
          />
          <Button type="submit">إضافة كود</Button>
        </form>

        <div className="flex flex-wrap gap-2.5 pt-2">
          {promos.map((p) => (
            <div
              key={p.id}
              className="inline-flex items-center gap-3 px-3 py-2 rounded-xl bg-surface-high border border-outline-variant text-xs"
            >
              <span className="font-mono font-bold text-lime-text">{p.code}</span>
              <span>
                {p.discount_value}
                {p.discount_type === "percentage" ? "%" : " ج.م"}
              </span>
              <button
                type="button"
                onClick={() => deletePromo(p.id)}
                className="text-error cursor-pointer"
                aria-label="حذف الكود"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Governorate Shipping */}
      <div className="p-5 rounded-2xl bg-surface-container border border-outline-variant space-y-5">
        <h2 className="font-headline font-bold text-base text-on-surface flex items-center gap-2">
          <Truck className="w-4 h-4 text-lime-text" />
          <span>إعدادات وأسعار الشحن</span>
        </h2>

        <form
          onSubmit={saveShippingSettings}
          className="p-4 rounded-xl bg-surface-high border border-outline-variant grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
        >
          <div className="space-y-1">
            <label className="text-xs font-headline font-bold text-on-surface block">
              طريقة حساب الشحن
            </label>
            <select
              value={shippingMode}
              onChange={(e) =>
                setShippingMode(e.target.value as "bosta_live" | "manual_rates")
              }
              className="w-full h-10 px-3 rounded-xl bg-surface-container border border-outline-variant text-xs font-headline font-bold text-on-surface outline-none"
            >
              <option value="bosta_live">تسعير بوسطة المباشر (من الغربية)</option>
              <option value="manual_rates">أسعار المحافظات اليدوية (من الجدول أدناه)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-headline font-bold text-on-surface block">
              حد الشحن المجاني (ج.م) — 0 لإلغائه
            </label>
            <input
              type="number"
              min={0}
              value={freeThreshold}
              onChange={(e) => setFreeThreshold(e.target.value)}
              placeholder="مثال: 1500"
              className="w-full h-10 px-3 rounded-xl bg-surface-container border border-outline-variant font-mono text-sm text-on-surface outline-none"
            />
          </div>

          <Button type="submit" loading={savingSettings} className="h-10">
            حفظ إعدادات الشحن
          </Button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {rates.map((r) => (
            <div
              key={r.id}
              className="p-3 rounded-xl bg-surface-high border border-outline-variant flex items-center justify-between gap-2 text-xs"
            >
              <span className="font-headline font-bold text-on-surface">{r.governorate}</span>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  defaultValue={r.fee}
                  onBlur={(e) => updateShippingFee(r.id, Number(e.target.value), r.estimated_days)}
                  className="w-16 h-8 px-2 rounded-lg bg-surface-container border border-outline-variant font-mono font-bold text-lime-text text-center outline-none"
                />
                <span className="text-on-surface-muted">ج.م</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
