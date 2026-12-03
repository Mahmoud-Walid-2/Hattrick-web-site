"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, ChevronLeft, Minus, Plus, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { Product } from "@/types/product";
import { formatEGP } from "@/lib/utils/format";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function ProductDetailView({ product }: { product: Product }) {
  const { addItem, openDrawer } = useCart();
  const { showToast } = useToast();

  const images = product.images?.length ? product.images : ["/images/logo.jpg"];
  const [activeImage, setActiveImage] = useState(images[0]);

  const activeVariants = useMemo(
    () => (product.variants ?? []).filter((v) => v.is_active),
    [product.variants]
  );

  const uniqueColors = useMemo(() => {
    const map = new Map<string, string>();
    activeVariants.forEach((v) => {
      if (!map.has(v.color_name)) map.set(v.color_name, v.color_hex);
    });
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [activeVariants]);

  const [selectedColor, setSelectedColor] = useState<string>(
    uniqueColors[0]?.name ?? ""
  );

  const variantsForColor = useMemo(
    () => activeVariants.filter((v) => v.color_name === selectedColor),
    [activeVariants, selectedColor]
  );

  const [selectedSize, setSelectedSize] = useState<string>(() => {
    const firstInStock = activeVariants.find((v) => v.color_name === uniqueColors[0]?.name && v.stock > 0);
    return firstInStock?.size ?? variantsForColor[0]?.size ?? "";
  });

  const selectedVariant = useMemo(
    () => variantsForColor.find((v) => v.size === selectedSize) ?? variantsForColor[0],
    [variantsForColor, selectedSize]
  );

  const [quantity, setQuantity] = useState(1);

  const handleColorChange = (colorName: string) => {
    setSelectedColor(colorName);
    const nextVariants = activeVariants.filter((v) => v.color_name === colorName);
    const available = nextVariants.find((v) => v.stock > 0) ?? nextVariants[0];
    if (available) setSelectedSize(available.size);
    setQuantity(1);
  };

  const handleAddToCart = () => {
    if (!selectedVariant || selectedVariant.stock <= 0) {
      showToast("هذا المقاس غير متوفر حالياً", "error");
      return;
    }

    addItem({
      variant_id: selectedVariant.id,
      product_id: product.id,
      slug: product.slug,
      name: product.name,
      image: images[0],
      size: selectedVariant.size,
      color_name: selectedVariant.color_name,
      color_hex: selectedVariant.color_hex,
      unit_price: product.price,
      quantity,
      max_stock: selectedVariant.stock,
    });
    showToast(`تمت إضافة ${product.name} للسلة`);
    openDrawer();
  };

  const inStock = (selectedVariant?.stock ?? 0) > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12">
      <nav className="flex items-center gap-2 text-xs text-on-surface-muted mb-6">
        <Link href="/" className="hover:text-lime-text transition-colors">
          الرئيسية
        </Link>
        <ChevronLeft className="w-3.5 h-3.5" />
        <span className="text-on-surface font-medium">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Gallery */}
        <div className="lg:col-span-6 space-y-3">
          <div className="aspect-[4/4.2] rounded-2xl overflow-hidden bg-surface-container border border-outline-variant">
            <img
              src={activeImage}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                    activeImage === img ? "border-brand-lime" : "border-outline-variant opacity-75 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt={`${product.name} ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            {product.badge_text && <Badge variant="lime">{product.badge_text}</Badge>}
            <h1 className="font-display font-extrabold text-2xl sm:text-4xl text-on-surface">
              {product.name}
            </h1>
            <p className="text-sm sm:text-base text-on-surface-muted">{product.subtitle}</p>
          </div>

          <div className="flex items-baseline gap-3 pb-5 border-b border-outline-variant">
            <span className="font-mono text-2xl sm:text-3xl font-bold text-lime-text tabular-nums">
              {formatEGP(product.price)}
            </span>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <span className="font-mono text-base text-on-surface-muted line-through tabular-nums">
                {formatEGP(product.compare_at_price)}
              </span>
            )}
          </div>

          {/* Color Selector */}
          {uniqueColors.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-headline font-bold text-on-surface">اللون:</span>
                <span className="text-on-surface-muted">{selectedColor}</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {uniqueColors.map((c) => {
                  const active = c.name === selectedColor;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => handleColorChange(c.name)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-headline font-bold transition-all cursor-pointer ${
                        active
                          ? "border-brand-lime bg-surface-high text-on-surface"
                          : "border-outline-variant bg-surface-container text-on-surface-muted hover:text-on-surface"
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-outline-variant"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                      {active && <Check className="w-3.5 h-3.5 text-lime-text" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {variantsForColor.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-headline font-bold text-on-surface">المقاس:</span>
                {selectedVariant && (
                  <span className={`text-xs font-medium ${inStock ? "text-lime-text" : "text-error"}`}>
                    {inStock ? `متوفر (${selectedVariant.stock} قطعة)` : "نفذت الكمية"}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2.5">
                {variantsForColor.map((v) => {
                  const active = v.size === selectedVariant?.size;
                  const outOfStock = v.stock <= 0;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={outOfStock}
                      onClick={() => {
                        setSelectedSize(v.size);
                        setQuantity(1);
                      }}
                      className={`min-w-14 h-11 px-4 rounded-xl border font-mono text-sm font-bold transition-all ${
                        outOfStock
                          ? "border-outline-variant/50 bg-surface-low text-on-surface-muted/40 line-through cursor-not-allowed"
                          : active
                          ? "border-brand-lime bg-brand-lime text-on-brand-lime cursor-pointer"
                          : "border-outline-variant bg-surface-container text-on-surface hover:border-brand-lime/60 cursor-pointer"
                      }`}
                    >
                      {v.size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Add to Cart */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <div className="inline-flex items-center justify-between sm:justify-center rounded-xl bg-surface-container border border-outline-variant h-12 px-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-9 h-9 flex items-center justify-center text-on-surface hover:text-lime-text cursor-pointer"
                aria-label="إنقاص الكمية"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center font-mono text-base font-bold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(selectedVariant?.stock ?? 1, q + 1))
                }
                disabled={!inStock || quantity >= (selectedVariant?.stock ?? 1)}
                className="w-9 h-9 flex items-center justify-center text-on-surface hover:text-lime-text disabled:opacity-40 cursor-pointer"
                aria-label="زيادة الكمية"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <Button
              size="lg"
              fullWidth
              disabled={!inStock}
              onClick={handleAddToCart}
            >
              <ShoppingBag className="w-5 h-5" />
              <span>{inStock ? "أضف إلى السلة" : "غير متوفر حالياً"}</span>
            </Button>
          </div>

          <p className="text-sm text-on-surface-muted leading-relaxed pt-2">
            {product.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-outline-variant">
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-container border border-outline-variant text-xs">
              <Truck className="w-4 h-4 text-lime-text shrink-0" />
              <span>دفع عند الاستلام لجميع المحافظات</span>
            </div>
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-container border border-outline-variant text-xs">
              <ShieldCheck className="w-4 h-4 text-lime-text shrink-0" />
              <span>ضمان جودة الخامة والاستبدال خلال 14 يوم</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
