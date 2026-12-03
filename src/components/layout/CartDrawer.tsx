"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowLeft } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatEGP } from "@/lib/utils/format";
import { Button } from "@/components/ui/Button";

export function CartDrawer() {
  const { items, subtotal, isDrawerOpen, closeDrawer, updateQuantity, removeItem } = useCart();

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-30 flex justify-end">
      <div
        onClick={closeDrawer}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
      />

      <aside className="relative z-40 w-full max-w-md bg-surface-low border-r border-outline-variant h-full flex flex-col shadow-2xl animate-panel-in">
        <div className="p-5 border-b border-outline-variant flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-lime-text" />
            <h2 className="font-headline text-lg font-bold text-on-surface">سلة التسوق</h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="إغلاق السلة"
            className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-on-surface hover:text-brand-lime cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-12 h-12 text-on-surface-muted mb-3 opacity-50" />
              <p className="font-headline font-bold text-on-surface">سلة التسوق فارغة</p>
              <p className="text-sm text-on-surface-muted mt-1">أضف منتجاتك المفضلة للبدء</p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.variant_id}
                className="flex gap-3.5 p-3 rounded-xl bg-surface-container border border-outline-variant"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 rounded-lg object-cover shrink-0 bg-surface-high"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeDrawer}
                    className="font-headline font-bold text-sm text-on-surface hover:text-lime-text line-clamp-1"
                  >
                    {item.name}
                  </Link>
                  <div className="flex items-center gap-2 mt-1 text-xs text-on-surface-muted">
                    <span>المقاس: {item.size}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-outline-variant"
                        style={{ backgroundColor: item.color_hex }}
                      />
                      {item.color_name}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center rounded-lg bg-surface-high border border-outline-variant">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.variant_id, item.quantity - 1)}
                        className="w-7 h-7 flex items-center justify-center text-on-surface hover:text-brand-lime cursor-pointer"
                        aria-label="إنقاص الكمية"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center font-mono text-xs font-bold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.variant_id, item.quantity + 1)}
                        disabled={item.quantity >= item.max_stock}
                        className="w-7 h-7 flex items-center justify-center text-on-surface hover:text-brand-lime disabled:opacity-40 cursor-pointer"
                        aria-label="زيادة الكمية"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-sm font-bold text-lime-text tabular-nums">
                        {formatEGP(item.unit_price * item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.variant_id)}
                        aria-label="حذف المنتج"
                        className="text-on-surface-muted hover:text-error cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-5 border-t border-outline-variant bg-surface-container space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-on-surface-muted">الإجمالي الفرعي</span>
              <span className="font-mono text-lg font-bold text-on-surface tabular-nums">
                {formatEGP(subtotal)}
              </span>
            </div>
            <p className="text-xs text-on-surface-muted">
              يتم احتساب تكلفة الشحن وكود الخصم في صفحة إتمام الطلب.
            </p>
            <Link href="/checkout" onClick={closeDrawer} className="block">
              <Button fullWidth size="lg">
                <span>إتمام الطلب</span>
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
