import { NextResponse } from "next/server";
import { calculateBostaShippingFee } from "@/lib/bosta/client";
import { getAdminSupabase } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const governorate = String(body?.governorate ?? "").trim();
    const subtotal = Number(body?.subtotal ?? 0);

    if (!governorate) {
      return NextResponse.json({ error: "المحافظة مطلوبة" }, { status: 400 });
    }

    const supabase = getAdminSupabase();
    let shippingMode: "bosta_live" | "manual_rates" = "bosta_live";
    let freeThreshold = 0;

    if (supabase) {
      const { data: settings } = await supabase
        .from("store_settings")
        .select("shipping_mode, free_shipping_threshold")
        .eq("id", "default")
        .maybeSingle();

      if (settings) {
        shippingMode =
          settings.shipping_mode === "manual_rates" ? "manual_rates" : "bosta_live";
        freeThreshold = Number(settings.free_shipping_threshold ?? 0);
      }
    }

    if (freeThreshold > 0 && subtotal >= freeThreshold) {
      return NextResponse.json({ fee: 0, source: "free" });
    }

    if (shippingMode === "manual_rates") {
      return NextResponse.json({ fee: null, source: "manual" });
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
