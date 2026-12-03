import { OrderStatus } from "@/types/order";

const BOSTA_BASE_URL = "https://app.bosta.co/api/v2";
export const BOSTA_PICKUP_CITY_NAME = "Gharbia";
export const BOSTA_PICKUP_CITY_CODE = "EG-07";

const GOVERNORATE_TO_BOSTA_CITY: Record<string, { code: string; name: string }> = {
  "القاهرة": { code: "EG-01", name: "Cairo" },
  "الإسكندرية": { code: "EG-02", name: "Alexandria" },
  "الجيزة": { code: "EG-25", name: "Giza" },
  "البحيرة": { code: "EG-04", name: "Behira" },
  "الدقهلية": { code: "EG-05", name: "Dakahlia" },
  "القليوبية": { code: "EG-06", name: "El Kalioubia" },
  "الغربية": { code: "EG-07", name: "Gharbia" },
  "كفر الشيخ": { code: "EG-08", name: "Kafr Alsheikh" },
  "المنوفية": { code: "EG-09", name: "Monufia" },
  "الشرقية": { code: "EG-10", name: "Sharqia" },
  "الإسماعيلية": { code: "EG-11", name: "Ismailia" },
  "السويس": { code: "EG-12", name: "Suez" },
  "بورسعيد": { code: "EG-13", name: "Port Said" },
  "دمياط": { code: "EG-14", name: "Damietta" },
  "الفيوم": { code: "EG-15", name: "Fayoum" },
  "بني سويف": { code: "EG-16", name: "Bani Suif" },
  "أسيوط": { code: "EG-17", name: "Assuit" },
  "سوهاج": { code: "EG-18", name: "Sohag" },
  "المنيا": { code: "EG-19", name: "Menya" },
  "قنا": { code: "EG-20", name: "Qena" },
  "أسوان": { code: "EG-21", name: "Aswan" },
  "الأقصر": { code: "EG-22", name: "Luxor" },
  "البحر الأحمر": { code: "EG-23", name: "Red Sea" },
  "مطروح": { code: "EG-28", name: "Matrouh" },
};

export function mapGovernorateToBostaCode(governorate: string): string {
  return GOVERNORATE_TO_BOSTA_CITY[governorate.trim()]?.code ?? "EG-01";
}

export function mapGovernorateToBostaName(governorate: string): string {
  return GOVERNORATE_TO_BOSTA_CITY[governorate.trim()]?.name ?? "Cairo";
}

export function mapBostaStateToOrderStatus(stateCode: number): OrderStatus | null {
  if (stateCode === 10) return "preparing";
  if ([20, 21, 22, 23, 24, 30, 40, 41].includes(stateCode)) return "shipped";
  if (stateCode === 45) return "delivered";
  if ([46, 48, 49, 100, 101].includes(stateCode)) return "cancelled";
  return null;
}

export async function calculateBostaShippingFee(
  governorate: string,
  codAmount: number
): Promise<number | null> {
  const apiKey = process.env.BOSTA_API_KEY;
  if (!apiKey) return null;

  const dropOffCity = mapGovernorateToBostaName(governorate);
  const url = new URL(`${BOSTA_BASE_URL}/pricing/shipment/calculator`);
  url.searchParams.set("pickupCity", BOSTA_PICKUP_CITY_NAME);
  url.searchParams.set("dropOffCity", dropOffCity);
  url.searchParams.set("cod", String(Math.max(0, Math.round(codAmount))));
  url.searchParams.set("type", "SEND");
  url.searchParams.set("size", "Normal");

  try {
    const res = await fetch(url.toString(), {
      headers: { Authorization: apiKey },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = await res.json();
    const fee = json?.data?.shippingFee;
    return typeof fee === "number" && fee >= 0 ? Math.round(fee) : null;
  } catch {
    return null;
  }
}

export interface CreateBostaDeliveryInput {
  orderCode: string;
  customerName: string;
  customerPhone: string;
  governorate: string;
  address: string;
  codAmount: number;
  itemsCount: number;
  description: string;
}

export interface BostaDeliveryResult {
  deliveryId: string;
  trackingNumber: string;
}

export async function createBostaDelivery(
  input: CreateBostaDeliveryInput
): Promise<BostaDeliveryResult> {
  const apiKey = process.env.BOSTA_API_KEY;
  if (!apiKey) {
    throw new Error("مفتاح BOSTA_API_KEY غير مضبوط في الإعدادات");
  }

  const nameParts = input.customerName.trim().split(/\s+/);
  const firstName = nameParts[0] || "عميل";
  const lastName = nameParts.slice(1).join(" ") || "هاتريك";

  const payload = {
    type: 10,
    cod: Math.round(input.codAmount),
    businessReference: input.orderCode,
    receiver: {
      firstName,
      lastName,
      phone: input.customerPhone,
    },
    pickupAddress: {
      city: BOSTA_PICKUP_CITY_CODE,
    },
    dropOffAddress: {
      city: mapGovernorateToBostaCode(input.governorate),
      firstLine: input.address,
    },
    specs: {
      packageType: "Parcel",
      packageDetails: {
        itemsCount: Math.max(1, input.itemsCount),
        description: input.description || "HATTRICK Streetwear Order",
      },
    },
  };

  const res = await fetch(`${BOSTA_BASE_URL}/deliveries?apiVersion=1`, {
    method: "POST",
    headers: {
      Authorization: apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const json = await res.json();
  if (!res.ok || !json?.success) {
    throw new Error(json?.message || "فشل إنشاء الشحنة على بوسطة");
  }

  const data = json.data ?? json;
  return {
    deliveryId: String(data._id || ""),
    trackingNumber: String(data.trackingNumber || ""),
  };
}
