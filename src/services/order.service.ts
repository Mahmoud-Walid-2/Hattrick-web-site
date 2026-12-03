import { getAdminSupabase } from "@/lib/supabase/server";
import { PublicOrderSummary } from "@/types/order";

export async function getPublicOrderByToken(
  token: string
): Promise<PublicOrderSummary | null> {
  const supabase = getAdminSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("orders")
    .select(
      "order_code, tracking_token, status, governorate, total, payment_method, bosta_tracking_number, created_at, updated_at"
    )
    .eq("tracking_token", token)
    .maybeSingle();

  if (error || !data) return null;
  return data as PublicOrderSummary;
}
