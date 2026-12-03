"use client";

import { useEffect, useMemo, useState } from "react";
import { Flame, Search, Sparkles, Trophy, X } from "lucide-react";
import { CollectionTag, Product, ProductCategory } from "@/types/product";
import { ProductCard } from "./ProductCard";

const TABS: { key: CollectionTag | "all"; label: string; icon: typeof Flame }[] = [
  { key: "all", label: "كل المنتجات", icon: Sparkles },
  { key: "trending", label: "الأكثر رواجاً", icon: Flame },
  { key: "best_seller", label: "الأكثر مبيعاً", icon: Trophy },
  { key: "new_arrival", label: "وصل حديثاً", icon: Sparkles },
];

const CATEGORIES: { key: ProductCategory | "all"; label: string }[] = [
  { key: "all", label: "جميع الأقسام" },
  { key: "tracksuits", label: "أطقم كاجوال" },
  { key: "hoodies", label: "هوديز" },
  { key: "pants", label: "بناطيل وكارجو" },
  { key: "tees", label: "تيشيرتات" },
];

export function CollectionTabs({
  products,
  gridColumns = 4,
}: {
  products: Product[];
  gridColumns?: 3 | 4;
}) {
  const [activeTab, setActiveTab] = useState<CollectionTag | "all">("all");
  const [activeCategory, setActiveCategory] = useState<ProductCategory | "all">("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchInput.trim().toLowerCase()), 200);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (activeTab !== "all" && p.collection_tag !== activeTab) return false;
      if (activeCategory !== "all" && p.category !== activeCategory) return false;
      if (debouncedQuery) {
        const hay = `${p.name} ${p.subtitle} ${p.description}`.toLowerCase();
        if (!hay.includes(debouncedQuery)) return false;
      }
      return true;
    });
  }, [products, activeTab, activeCategory, debouncedQuery]);

  const hasActiveFilters = activeTab !== "all" || activeCategory !== "all" || debouncedQuery.length > 0;

  const clearAll = () => {
    setActiveTab("all");
    setActiveCategory("all");
    setSearchInput("");
    setDebouncedQuery("");
  };

  return (
    <section id="collections" className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-headline font-bold text-2xl sm:text-3xl text-on-surface">
            تشكيلة هاتريك المختارة
          </h2>
          <p className="text-sm text-on-surface-muted mt-1">
            اختر الإطلالة المناسبة لخروجاتك اليومية
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-on-surface-muted absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="ابحث عن منتج..."
              className="w-full sm:w-56 h-10 pr-10 pl-8 rounded-xl bg-surface-container border border-outline-variant focus:border-brand-lime outline-none text-sm text-on-surface"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                aria-label="مسح البحث"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-on-surface-muted hover:text-on-surface cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="inline-flex p-1 rounded-xl bg-surface-container border border-outline-variant overflow-x-auto">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-headline text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                    active
                      ? "bg-brand-lime text-on-brand-lime shadow-sm"
                      : "text-on-surface-muted hover:text-on-surface"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setActiveCategory(cat.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-headline font-bold transition-colors cursor-pointer ${
                  active
                    ? "bg-surface-high border border-brand-lime text-lime-text"
                    : "bg-surface-container border border-outline-variant text-on-surface-muted hover:text-on-surface"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center gap-1 text-xs font-headline font-bold text-lime-text hover:underline cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>مسح الفلاتر ({filtered.length})</span>
          </button>
        )}
      </div>

      {products.length === 0 ? (
        <div className="p-12 rounded-2xl bg-surface-container border border-outline-variant text-center space-y-2">
          <p className="font-headline font-bold text-lg text-on-surface">
            قريباً — جاري تجهيز الدروب الجديد
          </p>
          <p className="text-sm text-on-surface-muted">
            لم يتم إضافة منتجات بعد. أضف منتجاتك من لوحة التحكم لتظهر هنا فوراً.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 rounded-2xl bg-surface-container border border-outline-variant text-center space-y-3">
          <p className="font-headline font-bold text-base text-on-surface">
            لا توجد منتجات مطابقة لبحثك
          </p>
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-headline font-bold text-lime-text hover:underline cursor-pointer"
          >
            عرض جميع المنتجات
          </button>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            gridColumns === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"
          } gap-5`}
        >
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
