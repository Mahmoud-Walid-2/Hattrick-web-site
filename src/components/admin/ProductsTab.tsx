"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { Product } from "@/types/product";
import { formatEGP } from "@/lib/utils/format";
import { useToast } from "@/context/ToastContext";
import { Button } from "@/components/ui/Button";

export function ProductsTab() {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("tracksuits");
  const [collectionTag, setCollectionTag] = useState("trending");
  const [imageUrl, setImageUrl] = useState("/images/logo.jpg");
  const [size, setSize] = useState("L");
  const [colorName, setColorName] = useState("أسود فحمي");
  const [stock, setStock] = useState("10");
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
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      setImageUrl(data.url);
      showToast("تم رفع الصورة بنجاح");
    } else {
      showToast(data.error || "تعذر رفع الصورة", "error");
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          subtitle,
          price: Number(price),
          category,
          collection_tag: collectionTag,
          images: [imageUrl],
          variants: [{ size, color_name: colorName, color_hex: "#161C20", stock: Number(stock) }],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "تعذر إضافة المنتج", "error");
      } else {
        showToast("تمت إضافة المنتج");
        setName("");
        setSubtitle("");
        setPrice("");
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
        className="p-5 rounded-2xl bg-surface-container border border-outline-variant space-y-4"
      >
        <h2 className="font-headline font-bold text-base text-on-surface flex items-center gap-2">
          <Plus className="w-4 h-4 text-lime-text" />
          <span>إضافة منتج جديد</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="اسم المنتج"
            className="h-10 px-3 rounded-xl bg-surface-high border border-outline-variant text-sm text-on-surface outline-none"
          />
          <input
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="وصف مختصر"
            className="h-10 px-3 rounded-xl bg-surface-high border border-outline-variant text-sm text-on-surface outline-none"
          />
          <input
            required
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="السعر (ج.م)"
            className="h-10 px-3 rounded-xl bg-surface-high border border-outline-variant text-sm font-mono text-on-surface outline-none"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-10 px-3 rounded-xl bg-surface-high border border-outline-variant text-sm text-on-surface outline-none"
          >
            <option value="tracksuits">ترينجات</option>
            <option value="hoodies">هوديز</option>
            <option value="pants">بناطيل وكارجو</option>
            <option value="tees">تيشيرتات</option>
          </select>
          <select
            value={collectionTag}
            onChange={(e) => setCollectionTag(e.target.value)}
            className="h-10 px-3 rounded-xl bg-surface-high border border-outline-variant text-sm text-on-surface outline-none"
          >
            <option value="trending">الأكثر رواجاً</option>
            <option value="best_seller">الأكثر مبيعاً</option>
            <option value="new_arrival">وصل حديثاً</option>
          </select>
          <label className="h-10 px-3 rounded-xl bg-surface-high border border-outline-variant text-xs flex items-center justify-center gap-2 cursor-pointer hover:border-brand-lime">
            <Upload className="w-4 h-4 text-lime-text" />
            <span>رفع صورة المنتج</span>
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            value={size}
            onChange={(e) => setSize(e.target.value)}
            placeholder="المقاس (M, L, XL)"
            className="h-10 px-3 rounded-xl bg-surface-high border border-outline-variant text-sm text-on-surface outline-none"
          />
          <input
            value={colorName}
            onChange={(e) => setColorName(e.target.value)}
            placeholder="اللون"
            className="h-10 px-3 rounded-xl bg-surface-high border border-outline-variant text-sm text-on-surface outline-none"
          />
          <input
            type="number"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            placeholder="المخزون"
            className="h-10 px-3 rounded-xl bg-surface-high border border-outline-variant text-sm font-mono text-on-surface outline-none"
          />
          <Button type="submit" loading={saving}>
            حفظ المنتج
          </Button>
        </div>
      </form>

      <div className="space-y-3">
        {loading ? (
          <p className="text-sm text-on-surface-muted">جاري تحميل المنتجات...</p>
        ) : (
          products.map((p) => (
            <div
              key={p.id}
              className="p-4 rounded-2xl bg-surface-container border border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <img
                  src={p.images?.[0] || "/images/logo.jpg"}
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
