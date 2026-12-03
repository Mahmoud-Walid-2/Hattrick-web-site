import { StorefrontConfig } from "@/types/store";

export const DEFAULT_STOREFRONT_CONFIG: StorefrontConfig = {
  marquee_enabled: true,
  marquee_items: [
    "كوليكشن هاتريك الجديد متاح الآن",
    "الدفع عند الاستلام لجميع محافظات مصر",
    "خامات قطنية ثقيلة وقصّات أوفرسايز عصرية",
  ],
  hero_badge: "HATTRICK",
  hero_title_1: "ستايل ستريت وير جريء،",
  hero_title_2: "مصمم لإطلالتك اليومية.",
  hero_subtitle: "تشكيلة هاتريك من الملابس الكاجوال والستريت وير بخامات قطنية ثقيلة وقصّات عصرية مع دفع عند الاستلام.",
  hero_cta_text: "تسوق الكوليكشن الآن",
  hero_image: "/images/hero-drop.jpg",
  grid_columns: 4,
  sections: [
    { id: "hero", label: "القسم الرئيسي (Hero)", enabled: true },
    { id: "collections", label: "تشكيلة المنتجات والفلاتر", enabled: true },
    { id: "pants", label: "قسم البناطيل والكارجو", enabled: true },
    { id: "flash_banner", label: "بانر كود الخصم", enabled: true },
  ],
};
