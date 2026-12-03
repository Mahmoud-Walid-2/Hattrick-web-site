export interface CartItem {
  variant_id: string;
  product_id: string;
  slug: string;
  name: string;
  image: string;
  size: string;
  color_name: string;
  color_hex: string;
  unit_price: number;
  quantity: number;
  max_stock: number;
}

export interface ShippingRate {
  id: string;
  governorate: string;
  fee: number;
  estimated_days: string;
  is_active: boolean;
}

export interface PromoCode {
  id: string;
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order_amount: number;
  max_uses: number | null;
  used_count: number;
  expires_at: string | null;
  is_active: boolean;
}

export interface FlashOffer {
  id: string;
  title: string;
  subtitle: string;
  badge_text: string;
  cta_text: string;
  cta_href: string;
  ends_at: string;
  is_active: boolean;
}

export type StoreSectionId = "hero" | "collections" | "pants" | "flash_banner";

export interface StoreSectionConfig {
  id: StoreSectionId;
  label: string;
  enabled: boolean;
}

export interface StorefrontConfig {
  marquee_enabled: boolean;
  marquee_items: string[];
  hero_badge: string;
  hero_title_1: string;
  hero_title_2: string;
  hero_subtitle: string;
  hero_cta_text: string;
  hero_image: string;
  grid_columns: 3 | 4;
  sections: StoreSectionConfig[];
}
