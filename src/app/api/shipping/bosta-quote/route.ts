import { NextResponse } from "next/server";
import { calculateBostaShippingFee } from "@/lib/bosta/client";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const governorate = String(body?.governorate ?? "").trim();
    const subtotal = Number(body?.subtotal ?? 0);

    if (!governorate) {
      return NextResponse.json({ error: "المحافظة مطلوبة" }, { status: 400 });
    }

    const bostaFee = await calculateBostaShippingFee(governorate, subtotal);
    if (bostaFee === null) {
      return NextResponse.json({ fee: null, source: "fallback" });
    }

    return NextResponse.json({ fee: bostaFee, source: "bosta" });
  } catch {
    return NextResponse.json({ fee: null, source: "fallback" });
  }
}
