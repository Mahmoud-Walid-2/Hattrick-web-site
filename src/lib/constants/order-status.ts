import { OrderStatus } from "@/types/order";

export interface OrderStatusMeta {
  key: OrderStatus;
  label: string;
  description: string;
  stepIndex: number;
}

export const ORDER_STATUS_STEPS: OrderStatusMeta[] = [
  {
    key: "pending",
    label: "تم استلام الطلب",
    description: "تم تسجيل طلبك وجاري مراجعته من فريق هاتريك.",
    stepIndex: 0,
  },
  {
    key: "preparing",
    label: "قيد التجهيز",
    description: "يتم الآن تجهيز وتغليف القطع الخاصة بك.",
    stepIndex: 1,
  },
  {
    key: "shipped",
    label: "خرج للتوصيل",
    description: "طلبك مع مندوب الشحن في طريقه إليك.",
    stepIndex: 2,
  },
  {
    key: "delivered",
    label: "تم التوصيل",
    description: "تم تسليم الطلب بنجاح. نتمنى لك إطلالة مميزة!",
    stepIndex: 3,
  },
];

export const ORDER_STATUS_MAP: Record<OrderStatus, OrderStatusMeta> = {
  pending: ORDER_STATUS_STEPS[0],
  preparing: ORDER_STATUS_STEPS[1],
  shipped: ORDER_STATUS_STEPS[2],
  delivered: ORDER_STATUS_STEPS[3],
  cancelled: {
    key: "cancelled",
    label: "ملغي",
    description: "تم إلغاء هذا الطلب.",
    stepIndex: -1,
  },
};
