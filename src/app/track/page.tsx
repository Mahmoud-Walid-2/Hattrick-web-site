"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PackageSearch, Phone, Hash, ArrowLeft } from "lucide-react";
import { MarqueeTicker } from "@/components/layout/MarqueeTicker";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/context/ToastContext";

export default function TrackLookupPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [orderCode, setOrderCode] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/orders/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_code: orderCode.trim(),
          phone: phone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "تعذر العثور على الطلب", "error");
        setLoading(false);
        return;
      }
      router.push(`/track/${data.tracking_token}`);
    } catch {
      showToast("حدث خطأ في الاتصال", "error");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <MarqueeTicker />
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <form
          onSubmit={handleLookup}
          className="w-full max-w-md p-7 rounded-2xl bg-surface-container border border-outline-variant shadow-xl space-y-5"
        >
          <div className="w-12 h-12 rounded-xl bg-brand-lime text-on-brand-lime flex items-center justify-center mx-auto">
            <PackageSearch className="w-6 h-6" />
          </div>

          <div className="text-center space-y-1">
            <h1 className="font-headline font-bold text-2xl text-on-surface">تتبع طلبك</h1>
            <p className="text-xs text-on-surface-muted">
              أدخل رقم الطلب ورقم الموبايل المسجل لمتابعة حالة الشحنة.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-headline font-bold text-on-surface flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5 text-lime-text" />
              <span>رقم الطلب</span>
            </label>
            <input
              type="text"
              dir="ltr"
              required
              value={orderCode}
              onChange={(e) => setOrderCode(e.target.value)}
              placeholder="HT-A1B2C3"
              className="w-full h-11 px-3.5 rounded-xl bg-surface-high border border-outline-variant focus:border-brand-lime outline-none font-mono text-sm uppercase text-on-surface text-right"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-headline font-bold text-on-surface flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-lime-text" />
              <span>رقم الموبايل</span>
            </label>
            <input
              type="tel"
              dir="ltr"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01012345678"
              className="w-full h-11 px-3.5 rounded-xl bg-surface-high border border-outline-variant focus:border-brand-lime outline-none font-mono text-sm text-on-surface text-right"
            />
          </div>

          <Button type="submit" fullWidth size="lg" loading={loading}>
            <span>عرض حالة الطلب</span>
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </form>
      </main>

      <Footer />
    </div>
  );
}
