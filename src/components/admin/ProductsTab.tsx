"use client";

import { useEffect, useState } from "react";
import { ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { Product } from "@/types/product";
import { formatEGP } from "@/lib/utils/format";
import { useToast } from "@/context/ToastContext";
import { Button } from "@/components/ui/Button";

interface DraftVariant {
  size: string;
  color_name: string;
  color_hex: string;
  stock: number;
}

const QUICK_SIZES = ["S", "M", "L", "XL", "XXL"];

export function ProductsTab() {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [compareAtPrice, setCompareAtPrice] = useState("");
  const [badgeText, setBadgeText] = useState("");
  const [category, setCategory] = useState("tracksuits");
  const [collectionTag, setCollectionTag] = useState("trending");

  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const [variants, setVariants] = useState<DraftVariant[]>([
    { size: "M", color_name: "أسود فحمي", color_hex: "#161C20", stock: 10 },
    { size: "L", color_name: "أسود فحمي", color_hex: "#161C20", stock: 10 },
  ]);
  const [draftSize, setDraftSize] = useState("XL");
  const [draftColor, setDraftColor] = useState("أسود فحمي");
  const [draftHex, setDraftHex] = useState("#161C20");
  const [draftStock, setDraftStock] = useState("10");
  const [saving, setSaving] = useState(false);

  const [addingVariantFor, setAddingVariantFor] = useState<string | null>(null);
  const [vSize, setVSize] = useState("XL");
  const [vColor, setVColor] = useState("أسود فحمي");
  const [vStock, setVStock] = useState("10");

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/products");
      const data = await res.json();
      setProducts(data.products ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (res.ok && data.url) {
          setImages((prev) => [...prev, data.url]);
        } else {
          showToast(data.error || "تعذر رفع الصورة", "error");
        }
      }
      showToast("تم رفع الصور بنجاح");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const addDraftVariant = () => {
    if (!draftSize.trim() || !draftColor.trim()) return;
    setVariants((prev) => [
      ...prev,
      {
        size: draftSize.trim().toUpperCase(),
        color_name: draftColor.trim(),
        color_hex: draftHex,
        stock: Math.max(0, Number(draftStock || 0)),
      },
    ]);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (variants.length === 0) {
      showToast("أضف مقاساً واحداً على الأقل", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          subtitle,
          description,
          price: Number(price),
          compare_at_price: compareAtPrice ? Number(compareAtPrice) : null,
          badge_text: badgeText.trim() || null,
          category,
          collection_tag: collectionTag,
          images: images.length > 0 ? images : ["/images/products/hoodie-volt.jpg"],
          variants,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "تعذر إضافة المنتج", "error");
      } else {
        showToast("تمت إضافة المنتج بنجاح");
        setName("");
        setSubtitle("");
        setDescription("");
        setPrice("");
        setCompareAtPrice("");
        setBadgeText("");
        setImages([]);
        loadProducts();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStock = async (variantId: string, nextStock: number) => {
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variant_id: variantId, stock: Math.max(0, nextStock) }),
    });
    if (res.ok) {
      showToast("تم تحديث المخزون");
      loadProducts();
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast("تم حذف المنتج");
    }
  };

  const handleAddVariant = async (productId: string) => {
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        add_variant: {
          product_id: productId,
          size: vSize,
          color_name: vColor,
          stock: Number(vStock),
        },
      }),
    });
    if (res.ok) {
      showToast("تمت إضافة المقاس الجديد");
      setAddingVariantFor(null);
      loadProducts();
    } else {
      const data = await res.json();
      showToast(data.error || "تعذر إضافة المقاس", "error");
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleCreate}
        className="p-6 rounded-2xl bg-surface-container border border-outline-variant space-y-6"
      >
        <div className="flex items-center justify-between border-b border-outline-variant pb-4">
          <h2 className="font-headline font-bold text-lg text-on-surface flex items-center gap-2">
            <Plus className="w-5 h-5 text-lime-text" />
            <span>إضافة منتج جديد</span>
          </h2>
          <span className="text-xs text-on-surface-muted">املأ البيانات والمقاسات ثم احفظ</span>
        </div>

        {/* Basic Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-headline font-bold text-on-surface block">اسم المنتج *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: هودي هاتريك أوفرسايز"
              className="w-full h-11 px-3.5 rounded-xl bg-surface-high border border-outline-variant focus:border-brand-lime text-sm text-on-surface outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-headline font-bold text-on-surface block">عنوان مختصر</label>
            <input
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="قطن 100% وزن 400 جم"
              className="w-full h-11 px-3.5 rounded-xl bg-surface-high border border-outline-variant focus:border-brand-lime text-sm text-on-surface outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-headline font-bold text-on-surface block">شارة (اختياري)</label>
            <input
              value={badgeText}
              onChange={(e) => setBadgeText(e.target.value)}
              placeholder="مثال: وصل حديثاً / خصم 20%"
              className="w-full h-11 px-3.5 rounded-xl bg-surface-high border border-outline-variant focus:border-brand-lime text-sm text-on-surface outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-headline font-bold text-on-surface block">السعر (ج.م) *</label>
            <input
              required
              type="number"
              min={1}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="950"
              className="w-full h-11 px-3.5 rounded-xl bg-surface-high border border-outline-variant focus:border-brand-lime text-sm font-mono text-on-surface outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-headline font-bold text-on-surface block">السعر قبل الخصم (اختياري)</label>
            <input
              type="number"
              min={1}
              value={compareAtPrice}
              onChange={(e) => setCompareAtPrice(e.target.value)}
              placeholder="1200"
              className="w-full h-11 px-3.5 rounded-xl bg-surface-high border border-outline-variant focus:border-brand-lime text-sm font-mono text-on-surface outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-headline font-bold text-on-surface block">القسم</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-surface-high border border-outline-variant text-sm text-on-surface outline-none"
              >
                <option value="tracksuits">أطقم كاجوال</option>
                <option value="hoodies">هوديز</option>
                <option value="pants">بناطيل وكارجو</option>
                <option value="tees">تيشيرتات</option>
                <option value="accessories">إكسسوارات</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-headline font-bold text-on-surface block">التصنيف</label>
              <select
                value={collectionTag}
                onChange={(e) => setCollectionTag(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-surface-high border border-outline-variant text-sm text-on-surface outline-none"
              >
                <option value="trending">الأكثر رواجاً</option>
                <option value="best_seller">الأكثر مبيعاً</option>
                <option value="new_arrival">وصل حديثاً</option>
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-headline font-bold text-on-surface block">وصف المنتج التفصيلي</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="تفاصيل الخامة، القصّة، وتعليمات العناية..."
            className="w-full p-3.5 rounded-xl bg-surface-high border border-outline-variant focus:border-brand-lime text-sm text-on-surface outline-none resize-none"
          />
        </div>

        {/* Images */}
        <div className="space-y-3 pt-2 border-t border-outline-variant">
          <label className="text-xs font-headline font-bold text-on-surface block">صور المنتج</label>
          <div className="flex flex-wrap items-center gap-3">
            <label className="w-24 h-24 rounded-xl bg-surface-high border-2 border-dashed border-outline-variant hover:border-brand-lime flex flex-col items-center justify-center gap-1.5 cursor-pointer text-xs text-on-surface-muted hover:text-lime-text transition-colors">
              {uploading ? (
                <Loader2 className="w-5 h-5 animate-spin text-lime-text" />
              ) : (
                <ImagePlus className="w-5 h-5 text-lime-text" />
              )}
              <span>{uploading ? "جاري الرفع..." : "رفع صور"}</span>
              <input type="file" accept="image/*" multiple onChange={handleUpload} className="hidden" />
            </label>

            {images.map((img, idx) => (
              <div key={idx} className="relative w-24 h-24 rounded-xl overflow-hidden border border-outline-variant group">
                <img src={img} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                  className="absolute top-1 left-1 w-6 h-6 rounded-full bg-black/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  aria-label="إزالة الصورة"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Variants Builder */}
        <div className="space-y-3 pt-2 border-t border-outline-variant">
          <label className="text-xs font-headline font-bold text-on-surface block">المقاسات والألوان والمخزون</label>

          <div className="flex flex-wrap items-end gap-3 p-3.5 rounded-xl bg-surface-high border border-outline-variant">
            <div className="space-y-1">
              <span className="text-[11px] text-on-surface-muted block">المقاس</span>
              <div className="flex items-center gap-1">
                {QUICK_SIZES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setDraftSize(s)}
                    className={`h-9 px-2.5 rounded-lg font-mono text-xs font-bold border cursor-pointer ${
                      draftSize === s
                        ? "bg-brand-lime text-on-brand-lime border-brand-lime"
                        : "bg-surface-container border-outline-variant text-on-surface"
                    }`}
                  >
                    {s}
                  </button>
                ))}
                <input
                  value={draftSize}
                  onChange={(e) => setDraftSize(e.target.value)}
                  className="w-16 h-9 px-2 rounded-lg bg-surface-container border border-outline-variant font-mono text-xs text-center text-on-surface outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] text-on-surface-muted block">اللون</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={draftHex}
                  onChange={(e) => setDraftHex(e.target.value)}
                  className="w-9 h-9 rounded-lg bg-transparent border border-outline-variant cursor-pointer"
                />
                <input
                  value={draftColor}
                  onChange={(e) => setDraftColor(e.target.value)}
                  placeholder="اسم اللون"
                  className="w-28 h-9 px-2.5 rounded-lg bg-surface-container border border-outline-variant text-xs text-on-surface outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] text-on-surface-muted block">الكمية</span>
              <input
                type="number"
                min={0}
                value={draftStock}
                onChange={(e) => setDraftStock(e.target.value)}
                className="w-20 h-9 px-2.5 rounded-lg bg-surface-container border border-outline-variant font-mono text-xs text-center text-on-surface outline-none"
              />
            </div>

            <Button type="button" size="sm" variant="secondary" onClick={addDraftVariant} className="h-9">
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة للقائمة</span>
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {variants.map((v, i) => (
              <div
                key={i}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-high border border-outline-variant text-xs"
              >
                <span className="w-3 h-3 rounded-full border border-outline-variant" style={{ backgroundColor: v.color_hex }} />
                <span className="font-mono font-bold text-lime-text">{v.size}</span>
                <span>{v.color_name}</span>
                <span className="text-on-surface-muted font-mono">({v.stock})</span>
                <button
                  type="button"
                  onClick={() => setVariants((prev) => prev.filter((_, idx) => idx !== i))}
                  className="text-on-surface-muted hover:text-error cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <Button type="submit" size="lg" loading={saving}>
            حفظ ونشر المنتج
          </Button>
        </div>
      </form>

      {/* Existing Products */}
      <div className="space-y-3">
        {loading ? (
          <p className="text-sm text-on-surface-muted">جاري تحميل المنتجات...</p>
        ) : (
          products.map((p) => (
            <div
              key={p.id}
              className="p-4 rounded-2xl bg-surface-container border border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4 flex-wrap"
            >
              <div className="flex items-center gap-3">
                <img
                  src={p.images?.[0] || "/images/products/hoodie-volt.jpg"}
                  alt={p.name}
                  className="w-14 h-14 rounded-xl object-cover bg-surface-high"
                />
                <div>
                  <h3 className="font-headline font-bold text-sm text-on-surface">{p.name}</h3>
                  <p className="font-mono text-xs text-lime-text">{formatEGP(p.price)}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(p.variants ?? []).map((v) => (
                  <div
                    key={v.id}
                    className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-surface-high border border-outline-variant text-xs"
                  >
                    <span>
                      {v.size} / {v.color_name}:
                    </span>
                    <input
                      type="number"
                      defaultValue={v.stock}
                      onBlur={(e) => handleUpdateStock(v.id, Number(e.target.value))}
                      className="w-12 bg-transparent font-mono font-bold text-lime-text outline-none text-center"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setAddingVariantFor(addingVariantFor === p.id ? null : p.id)}
                  className="h-9 px-2.5 rounded-lg bg-surface-high border border-outline-variant hover:border-brand-lime text-xs font-headline font-bold text-lime-text flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>مقاس</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(p.id)}
                  className="w-9 h-9 rounded-lg bg-error-container text-on-error-container flex items-center justify-center cursor-pointer"
                  aria-label="حذف"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {addingVariantFor === p.id && (
                <div className="w-full pt-3 mt-2 border-t border-outline-variant flex flex-wrap items-center gap-2">
                  <input
                    value={vSize}
                    onChange={(e) => setVSize(e.target.value)}
                    placeholder="المقاس"
                    className="w-20 h-9 px-2.5 rounded-lg bg-surface-high border border-outline-variant text-xs text-on-surface outline-none"
                  />
                  <input
                    value={vColor}
                    onChange={(e) => setVColor(e.target.value)}
                    placeholder="اللون"
                    className="w-28 h-9 px-2.5 rounded-lg bg-surface-high border border-outline-variant text-xs text-on-surface outline-none"
                  />
                  <input
                    type="number"
                    value={vStock}
                    onChange={(e) => setVStock(e.target.value)}
                    placeholder="الكمية"
                    className="w-20 h-9 px-2.5 rounded-lg bg-surface-high border border-outline-variant text-xs font-mono text-on-surface outline-none"
                  />
                  <Button type="button" size="sm" onClick={() => handleAddVariant(p.id)}>
                    حفظ المقاس
                  </Button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
