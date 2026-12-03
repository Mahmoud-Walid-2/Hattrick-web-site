import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/server";
import { mapBostaStateToOrderStatus } from "@/lib/bosta/client";

export async function POST(req: Request) {
  try {
    const expectedSecret = process.env.BOSTA_WEBHOOK_SECRET;
    if (expectedSecret) {
      const { searchParams } = new URL(req.url);
      const querySecret = searchParams.get("secret");
      const headerSecret = req.headers.get("x-bosta-secret") || req.headers.get("authorization");
      if (querySecret !== expectedSecret && headerSecret !== expectedSecret) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const body = await req.json();
    const stateCode = Number(body?.state);
    const trackingNumber = body?.trackingNumber ? String(body.trackingNumber) : null;
    const businessReference = body?.businessReference ? String(body.businessReference) : null;

    const mappedStatus = mapBostaStateToOrderStatus(stateCode);
    if (!mappedStatus) {
      return NextResponse.json({ ok: true, ignored: true, state: stateCode });
    }

    const supabase = getAdminSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
    }

    if (trackingNumber) {
      const { data: updatedByTracking } = await supabase
        .from("orders")
        .update({ status: mappedStatus, updated_at: new Date().toISOString() })
        .eq("bosta_tracking_number", trackingNumber)
        .select("id");

      if (updatedByTracking && updatedByTracking.length > 0) {
        return NextResponse.json({ ok: true, status: mappedStatus });
      }
    }

    if (businessReference) {
      await supabase
        .from("orders")
        .update({
          status: mappedStatus,
          bosta_tracking_number: trackingNumber,
          updated_at: new Date().toISOString(),
        })
        .eq("order_code", businessReference);
    }

    return NextResponse.json({ ok: true, status: mappedStatus });
  } catch {
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
