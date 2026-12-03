"use client";

import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  ImagePlus,
  LayoutTemplate,
  Loader2,
  Plus,
  X,
} from "lucide-react";
import { StorefrontConfig } from "@/types/store";
import { DEFAULT_STOREFRONT_CONFIG } from "@/lib/constants/storefront-defaults";
import { useToast } from "@/context/ToastContext";
import { Button } from "@/components/ui/Button";

export function StorefrontTab() {
  const { showToast } = useToast();
  const [config, setConfig] = useState<StorefrontConfig>(DEFAULT_STOREFRONT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [newMarquee, setNewMarquee] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d?.settings?.store_config) {
          setConfig(d.settings.store_config);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const moveSection = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= config.sections.length) return;
    const next = [...config.sections];
    [next[index], next[target]] = [next[target], next[index]];
    setConfig((prev) => ({ ...prev, sections: next }));
  };

  const toggleSection = (index: number) => {
    const next = config.sections.map((s, i) =>
      i === index ? { ...s, enabled: !s.enabled } : s
    );
    setConfig((prev) => ({ ...prev, sections: next }));
  };

  const handleHeroUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingHero(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setConfig((prev) => ({ ...prev, hero_image: data.url }));
        showToast("تم رفع صورة الواجهة");
      } else {
        showToast(data.error || "تعذر رفع الصورة", "error");
      }
    } finally {
      setUploadingHero(false);
    }
  };

  const addMarqueeItem = () => {
    const text = newMarquee.trim();
    if (!text) return;
    setConfig((prev) => ({ ...prev, marquee_items: [...prev.marquee_items, text] }));
    setNewMarquee("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ store_config: config }),
      });
      if (res.ok) showToast("تم حفظ تصميم وترتيب المتجر");
      else showToast("تعذر حفظ الإعدادات", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-on-surface-muted">جاري تحميل إعدادات المتجر...</p>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
      {/* Sections Ordering & Visibility */}
      <div className="p-6 rounded-2xl bg-surface-container border border-outline-variant space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline font-bold text-base text-on-surface flex items-center gap-2">
            <LayoutTemplate className="w-4 h-4 text-lime-text" />
            <span>ترتيب وإظهار أقسام الصفحة الرئيسية</span>
          </h2>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-on-surface-muted">عدد الأعمدة:</span>
            {[3, 4].map((cols) => (
              <button
                key={cols}
                type="button"
                onClick={() => setConfig((p) => ({ ...p, grid_columns: cols as 3 | 4 }))}
                className={`px-3 py-1 rounded-lg font-mono font-bold border cursor-pointer ${
                  config.grid_columns === cols
                    ? "bg-brand-lime text-on-brand-lime border-brand-lime"
                    : "bg-surface-high border-outline-variant text-on-surface"
                }`}
              >
                {cols}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          {config.sections.map((sec, idx) => (
            <div
              key={sec.id}
              className="p-3.5 rounded-xl bg-surface-high border border-outline-variant flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-on-surface-muted w-5">{idx + 1}.</span>
                <span className={`font-headline font-bold text-sm ${sec.enabled ? "text-on-surface" : "text-on-surface-muted line-through"}`}>
                  {sec.label}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveSection(idx, -1)}
                  className="w-8 h-8 rounded-lg bg-surface-container border border-outline-variant flex items-center justify-center disabled:opacity-30 cursor-pointer"
                  aria-label="تحريك لأعلى"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === config.sections.length - 1}
                  onClick={() => moveSection(idx, 1)}
                  className="w-8 h-8 rounded-lg bg-surface-container border border-outline-variant flex items-center justify-center disabled:opacity-30 cursor-pointer"
                  aria-label="تحريك لأسفل"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleSection(idx)}
                  className={`h-8 px-3 rounded-lg text-xs font-headline font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    sec.enabled
                      ? "bg-brand-lime/20 text-lime-text border border-brand-lime/40"
                      : "bg-surface-container text-on-surface-muted border border-outline-variant"
                  }`}
                >
                  {sec.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{sec.enabled ? "ظاهر" : "مخفي"}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hero Section Content */}
      <div className="p-6 rounded-2xl bg-surface-container border border-outline-variant space-y-4">
        <h2 className="font-headline font-bold text-base text-on-surface">نصوص وصورة الواجهة الرئيسية (Hero)</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-headline font-bold text-on-surface block">السطر الأول للعنوان</label>
            <input
              value={config.hero_title_1}
              onChange={(e) => setConfig((p) => ({ ...p, hero_title_1: e.target.value }))}
              className="w-full h-10 px-3 rounded-xl bg-surface-high border border-outline-variant text-sm text-on-surface outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-headline font-bold text-on-surface block">السطر الثاني (باللون المميز)</label>
            <input
              value={config.hero_title_2}
              onChange={(e) => setConfig((p) => ({ ...p, hero_title_2: e.target.value }))}
              className="w-full h-10 px-3 rounded-xl bg-surface-high border border-outline-variant text-sm text-on-surface outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-headline font-bold text-on-surface block">الشارة العلوية</label>
            <input
              value={config.hero_badge}
              onChange={(e) => setConfig((p) => ({ ...p, hero_badge: e.target.value }))}
              className="w-full h-10 px-3 rounded-xl bg-surface-high border border-outline-variant text-sm text-on-surface outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-headline font-bold text-on-surface block">نص الزر الرئيسي</label>
            <input
              value={config.hero_cta_text}
              onChange={(e) => setConfig((p) => ({ ...p, hero_cta_text: e.target.value }))}
              className="w-full h-10 px-3 rounded-xl bg-surface-high border border-outline-variant text-sm text-on-surface outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-headline font-bold text-on-surface block">الوصف أسفل العنوان</label>
          <textarea
            rows={2}
            value={config.hero_subtitle}
            onChange={(e) => setConfig((p) => ({ ...p, hero_subtitle: e.target.value }))}
            className="w-full p-3 rounded-xl bg-surface-high border border-outline-variant text-sm text-on-surface outline-none resize-none"
          />
        </div>

        <div className="flex items-center gap-4 pt-2">
          <img
            src={config.hero_image || "/images/hero-drop.jpg"}
            alt="Hero"
            className="w-20 h-20 rounded-xl object-cover border border-outline-variant"
          />
          <label className="h-10 px-4 rounded-xl bg-surface-high border border-outline-variant hover:border-brand-lime inline-flex items-center gap-2 text-xs font-headline font-bold cursor-pointer">
            {uploadingHero ? <Loader2 className="w-4 h-4 animate-spin text-lime-text" /> : <ImagePlus className="w-4 h-4 text-lime-text" />}
            <span>تغيير صورة الواجهة</span>
            <input type="file" accept="image/*" onChange={handleHeroUpload} className="hidden" />
          </label>
        </div>
      </div>

      {/* Marquee Ticker Control */}
      <div className="p-6 rounded-2xl bg-surface-container border border-outline-variant space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline font-bold text-base text-on-surface">الشريط المتحرك العلوي</h2>
          <button
            type="button"
            onClick={() => setConfig((p) => ({ ...p, marquee_enabled: !p.marquee_enabled }))}
            className={`h-8 px-3 rounded-lg text-xs font-headline font-bold cursor-pointer ${
              config.marquee_enabled
                ? "bg-brand-lime text-on-brand-lime"
                : "bg-surface-high border border-outline-variant text-on-surface-muted"
            }`}
          >
            {config.marquee_enabled ? "مفعل" : "مخفي"}
          </button>
        </div>

        <div className="flex gap-2">
          <input
            value={newMarquee}
            onChange={(e) => setNewMarquee(e.target.value)}
            placeholder="أضف جملة جديدة للشريط..."
            className="flex-1 h-10 px-3 rounded-xl bg-surface-high border border-outline-variant text-sm text-on-surface outline-none"
          />
          <Button type="button" size="sm" variant="secondary" onClick={addMarqueeItem} className="h-10 px-4">
            <Plus className="w-4 h-4" />
            <span>إضافة</span>
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {config.marquee_items.map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-high border border-outline-variant text-xs"
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() =>
                  setConfig((p) => ({
                    ...p,
                    marquee_items: p.marquee_items.filter((_, i) => i !== idx),
                  }))
                }
                className="text-on-surface-muted hover:text-error cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" size="lg" loading={saving}>
          حفظ جميع تغييرات المتجر
        </Button>
      </div>
    </form>
  );
}
