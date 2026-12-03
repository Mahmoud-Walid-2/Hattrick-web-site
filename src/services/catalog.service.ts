import { getPublicSupabase } from "@/lib/supabase/client";
import { getAdminSupabase } from "@/lib/supabase/server";
import {
  FALLBACK_FLASH_OFFER,
  FALLBACK_PRODUCTS,
  FALLBACK_SHIPPING_RATES,
} from "@/lib/constants/mock-data";
import { Product } from "@/types/product";
import { FlashOffer, ShippingRate, StorefrontConfig } from "@/types/store";
import { DEFAULT_STOREFRONT_CONFIG } from "@/lib/constants/storefront-defaults";

export async function getActiveProducts(): Promise<Product[]> {
  const supabase = getPublicSupabase();
  if (!supabase) return FALLBACK_PRODUCTS;

  const { data, error } = await supabase
    .from("products")
    .select("*, variants:product_variants(*)")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return data as Product[];
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const decoded = decodeURIComponent(slug);
  const supabase = getPublicSupabase();

  if (!supabase) {
    return FALLBACK_PRODUCTS.find((p) => p.slug === decoded) ?? null;
  }

  const { data, error } = await supabase
    .from("products")
    .select("*, variants:product_variants(*)")
    .eq("slug", decoded)
    .eq("is_active", true)
    .single();

  if (error || !data) {
    return null;
  }

  return data as Product;
}

export async function getActiveShippingRates(): Promise<ShippingRate[]> {
  const supabase = getPublicSupabase();
  if (!supabase) return FALLBACK_SHIPPING_RATES;

  const { data, error } = await supabase
    .from("shipping_rates")
    .select("*")
    .eq("is_active", true)
    .order("fee", { ascending: true });

  if (error || !data || data.length === 0) {
    return FALLBACK_SHIPPING_RATES;
  }

  return data as ShippingRate[];
}

export async function getActiveFlashOffer(): Promise<FlashOffer | null> {
  const supabase = getPublicSupabase();
  if (!supabase) return FALLBACK_FLASH_OFFER;

  const { data, error } = await supabase
    .from("flash_offers")
    .select("*")
    .eq("is_active", true)
    .order("ends_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data as FlashOffer;
}

export async function getFeaturedPromo(): Promise<{
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order_amount: number;
} | null> {
  const supabase = getAdminSupabase();
  if (!supabase) return null;

  const { data } = await supabase
    .from("promo_codes")
    .select("code, discount_type, discount_value, min_order_amount")
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();

  return data ?? null;
}

export async function getStorefrontConfig(): Promise<StorefrontConfig> {
  const supabase = getPublicSupabase();
  if (!supabase) return DEFAULT_STOREFRONT_CONFIG;

  const { data } = await supabase
    .from("store_settings")
    .select("store_config")
    .eq("id", "default")
    .maybeSingle();

  if (!data?.store_config) return DEFAULT_STOREFRONT_CONFIG;

  return {
    ...DEFAULT_STOREFRONT_CONFIG,
    ...(data.store_config as Partial<StorefrontConfig>),
  };
}
