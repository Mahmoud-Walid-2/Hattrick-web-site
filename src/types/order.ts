export type OrderStatus = "pending" | "preparing" | "shipped" | "delivered" | "cancelled";

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  variant_id: string;
  product_name: string;
  size: string;
  color_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface PublicOrderSummary {
  order_code: string;
  tracking_token: string;
  status: OrderStatus;
  governorate: string;
  total: number;
  payment_method: "cod";
  bosta_tracking_number?: string | null;
  bosta_delivery_id?: string | null;
  created_at: string;
  updated_at: string;
}

export interface PrivateOrderDetails extends PublicOrderSummary {
  customer_name: string;
  customer_phone: string;
  address: string;
  notes: string | null;
  subtotal: number;
  discount_amount: number;
  shipping_fee: number;
  promo_code: string | null;
  items: OrderItem[];
}

export interface CreateOrderPayload {
  customer_name: string;
  customer_phone: string;
  governorate: string;
  address: string;
  notes?: string;
  promo_code?: string;
  items: {
    variant_id: string;
    quantity: number;
  }[];
}
