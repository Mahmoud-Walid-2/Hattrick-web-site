"use client";

import { useState } from "react";
import Link from "next/link";
import { LogOut, Package, Percent, ShoppingCart, ExternalLink, AlertTriangle, LayoutTemplate } from "lucide-react";
import { PinGate } from "./PinGate";
import { OrdersTab } from "./OrdersTab";
import { ProductsTab } from "./ProductsTab";
import { PromosShippingTab } from "./PromosShippingTab";
import { StorefrontTab } from "./StorefrontTab";

type Tab = "orders" | "products" | "storefront" | "settings";

export function AdminDashboard({
  initialAuth,
  supabaseConfigured,
}: {
  initialAuth: boolean;
  supabaseConfigured: boolean;
}) {
  const [authenticated, setAuthenticated] = useState(initialAuth);
  const [tab, setTab] = useState<Tab>("orders");

  if (!authenticated) {
    return <PinGate onUnlocked={() => setAuthenticated(true)} />;
  }

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="sticky top-0 z-10 bg-surface-low border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-display font-extrabold text-lg text-lime-text">HATTRICK VAULT</span>
            <span className="text-xs text-on-surface-muted hidden sm:inline">لوحة التحكم</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-headline font-bold text-on-surface-muted hover:text-lime-text"
            >
              <span>المتجر</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container border border-outline-variant text-xs font-headline font-bold text-error cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {!supabaseConfigured && (
          <div className="p-4 rounded-2xl bg-error-container text-on-error-container text-xs sm:text-sm flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-headline font-bold">قاعدة البيانات (Supabase) غير مربوطة بعد</p>
              <p className="opacity-90 mt-0.5">
                أضف مفاتيح Supabase في ملف <code>.env.local</code> (أو إعدادات Vercel) وشغّل ملف{" "}
                <code>supabase/schema.sql</code> لتفعيل حفظ المنتجات والطلبات.
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {[
            { key: "orders" as Tab, label: "الطلبات", icon: ShoppingCart },
            { key: "products" as Tab, label: "المنتجات والمخزون", icon: Package },
            { key: "storefront" as Tab, label: "تصميم وترتيب المتجر", icon: LayoutTemplate },
            { key: "settings" as Tab, label: "الخصومات والشحن والعروض", icon: Percent },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-headline text-sm font-bold cursor-pointer transition-all ${
                  active
                    ? "bg-brand-lime text-on-brand-lime"
                    : "bg-surface-container border border-outline-variant text-on-surface-muted hover:text-on-surface"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {tab === "orders" && <OrdersTab />}
        {tab === "products" && <ProductsTab />}
        {tab === "storefront" && <StorefrontTab />}
        {tab === "settings" && <PromosShippingTab />}
      </main>
    </div>
  );
}
