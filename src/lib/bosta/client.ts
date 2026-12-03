import { OrderStatus } from "@/types/order";

const BOSTA_BASE_URL = "https://app.bosta.co/api/v2";

const GOVERNORATE_TO_BOSTA_CODE: Record<string, string> = {
  "القاهرة": "EG-01",
  "الإسكندرية": "EG-02",
  "الجيزة": "EG-25",
  "البحيرة": "EG-04",
  "الدقهلية": "EG-05",
  "القليوبية": "EG-06",
  "الغربية": "EG-07",
  "كفر الشيخ": "EG-08",
  "المنوفية": "EG-09",
  "الشرقية": "EG-10",
  "الإسماعيلية": "EG-11",
  "السويس": "EG-12",
  "بورسعيد": "EG-13",
  "دمياط": "EG-14",
  "الفيوم": "EG-15",
  "بني سويف": "EG-16",
  "أسيوط": "EG-17",
  "سوهاج": "EG-18",
  "المنيا": "EG-19",
  "قنا": "EG-20",
  "أسوان": "EG-21",
  "الأقصر": "EG-22",
  "البحر الأحمر": "EG-23",
  "مطروح": "EG-28",
};

export function mapGovernorateToBostaCode(governorate: string): string {
  return GOVERNORATE_TO_BOSTA_CODE[governorate.trim()] ?? "EG-01";
}

export function mapBostaStateToOrderStatus(stateCode: number): OrderStatus | null {
  if (stateCode === 10) return "preparing";
  if ([20, 21, 22, 23, 24, 30, 40, 41].includes(stateCode)) return "shipped";
  if (stateCode === 45) return "delivered";
  if ([46, 48, 49, 100, 101].includes(stateCode)) return "cancelled";
  return null;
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
