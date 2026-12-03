export type CollectionTag = "trending" | "best_seller" | "new_arrival";

export type ProductCategory = "tracksuits" | "hoodies" | "pants" | "tees" | "accessories";

export interface ProductVariant {
  id: string;
  product_id: string;
  size: string;
  color_name: string;
  color_hex: string;
  sku: string;
  stock: number;
  is_active: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  category: ProductCategory;
  collection_tag: CollectionTag;
  price: number;
  compare_at_price: number | null;
  images: string[];
  badge_text: string | null;
  is_active: boolean;
  created_at: string;
  variants?: ProductVariant[];
}
