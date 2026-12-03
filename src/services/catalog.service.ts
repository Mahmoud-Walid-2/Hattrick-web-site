import { getPublicSupabase } from "@/lib/supabase/client";
import {
  FALLBACK_FLASH_OFFER,
  FALLBACK_PRODUCTS,
  FALLBACK_SHIPPING_RATES,
} from "@/lib/constants/mock-data";
import { Product } from "@/types/product";
import { FlashOffer, ShippingRate } from "@/types/store";

export async function getActiveProducts(): Promise<Product[]> {
  const supabase = getPublicSupabase();
  if (!supabase) return FALLBACK_PRODUCTS;

  const { data, error } = await supabase
    .from("products")
    .select("*, variants:product_variants(*)")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error || !data || data.length === 0) {
    return FALLBACK_PRODUCTS;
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
    return FALLBACK_PRODUCTS.find((p) => p.slug === decoded) ?? null;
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
    return FALLBACK_FLASH_OFFER;
  }

  return data as FlashOffer;
}
