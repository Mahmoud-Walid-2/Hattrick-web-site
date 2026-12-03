import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth/admin-session";
import { getAdminSupabase } from "@/lib/supabase/server";
import { DEFAULT_STOREFRONT_CONFIG } from "@/lib/constants/storefront-defaults";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const supabase = getAdminSupabase();
  if (!supabase) {
    return NextResponse.json({
      settings: {
        shipping_mode: "bosta_live",
        free_shipping_threshold: 0,
        store_config: DEFAULT_STOREFRONT_CONFIG,
      },
    });
  }

  const { data } = await supabase
    .from("store_settings")
    .select("*")
    .eq("id", "default")
    .maybeSingle();

  return NextResponse.json({
    settings: {
      shipping_mode: data?.shipping_mode ?? "bosta_live",
      free_shipping_threshold: data?.free_shipping_threshold ?? 0,
      store_config: {
        ...DEFAULT_STOREFRONT_CONFIG,
        ...(data?.store_config ?? {}),
      },
    },
  });
}

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const supabase = getAdminSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "قاعدة البيانات غير مفعلة" }, { status: 503 });
  }

  const body = await req.json();

  const { data: existing } = await supabase
    .from("store_settings")
    .select("*")
    .eq("id", "default")
    .maybeSingle();

  const payload = {
    id: "default",
    shipping_mode:
      body?.shipping_mode !== undefined
        ? body.shipping_mode === "manual_rates"
          ? "manual_rates"
          : "bosta_live"
        : existing?.shipping_mode ?? "bosta_live",
    free_shipping_threshold:
      body?.free_shipping_threshold !== undefined
        ? Math.max(0, Number(body.free_shipping_threshold))
        : existing?.free_shipping_threshold ?? 0,
    store_config:
      body?.store_config !== undefined
        ? body.store_config
        : existing?.store_config ?? DEFAULT_STOREFRONT_CONFIG,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase.from("store_settings").upsert(payload);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
