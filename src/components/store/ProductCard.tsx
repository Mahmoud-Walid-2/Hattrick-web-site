"use client";

import Link from "next/link";
import { ShoppingBag, Eye } from "lucide-react";
import { Product } from "@/types/product";
import { formatEGP } from "@/lib/utils/format";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { Badge } from "@/components/ui/Badge";

export function ProductCard({ product }: { product: Product }) {
  const { addItem, openDrawer } = useCart();
  const { showToast } = useToast();

  const variants = product.variants ?? [];
  const availableVariant = variants.find((v) => v.is_active && v.stock > 0);
  const totalStock = variants.reduce((sum, v) => sum + (v.is_active ? v.stock : 0), 0);
  const mainImage = product.images?.[0] || "/images/logo.jpg";

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!availableVariant) {
      showToast("نفذت الكمية لهذا المنتج حالياً", "error");
      return;
    }
    addItem({
      variant_id: availableVariant.id,
      product_id: product.id,
      slug: product.slug,
      name: product.name,
      image: mainImage,
      size: availableVariant.size,
      color_name: availableVariant.color_name,
      color_hex: availableVariant.color_hex,
      unit_price: product.price,
      quantity: 1,
      max_stock: availableVariant.stock,
    });
    showToast(`تمت إضافة ${product.name} (${availableVariant.size}) للسلة`);
    openDrawer();
  };

  return (
    <div className="group rounded-2xl bg-surface-container border border-outline-variant hover:border-brand-lime/70 transition-all duration-200 hover:-translate-y-1 flex flex-col overflow-hidden">
      <Link href={`/products/${product.slug}`} className="relative aspect-[4/4.3] bg-surface-high overflow-hidden">
        <img
          src={mainImage}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {product.badge_text && (
          <div className="absolute top-3 right-3">
            <Badge variant="lime">{product.badge_text}</Badge>
          </div>
        )}
        {totalStock === 0 && (
          <div className="absolute inset-0 bg-black/55 flex items-center justify-center">
            <Badge variant="error">نفذت الكمية</Badge>
          </div>
        )}
      </Link>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <Link
            href={`/products/${product.slug}`}
            className="font-headline font-bold text-base text-on-surface group-hover:text-lime-text transition-colors line-clamp-1"
          >
            {product.name}
          </Link>
          <p className="text-xs text-on-surface-muted mt-1 line-clamp-1">{product.subtitle}</p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant/60">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-base font-bold text-lime-text tabular-nums">
              {formatEGP(product.price)}
            </span>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <span className="font-mono text-xs text-on-surface-muted line-through tabular-nums">
                {formatEGP(product.compare_at_price)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              href={`/products/${product.slug}`}
              aria-label={`عرض ${product.name}`}
              className="w-9 h-9 rounded-lg bg-surface-high border border-outline-variant hover:border-brand-lime flex items-center justify-center text-on-surface transition-colors"
            >
              <Eye className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={!availableVariant}
              aria-label={`إضافة ${product.name} للسلة`}
              className="w-9 h-9 rounded-lg bg-brand-lime text-on-brand-lime hover:brightness-105 disabled:opacity-40 flex items-center justify-center transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              <ShoppingBag className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
