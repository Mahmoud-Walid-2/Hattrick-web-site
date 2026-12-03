import { isAdminAuthenticated } from "@/lib/auth/admin-session";
import { getAdminSupabase } from "@/lib/supabase/server";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminVaultPage() {
  const authenticated = await isAdminAuthenticated();
  const supabaseConfigured = Boolean(getAdminSupabase());
  return (
    <AdminDashboard
      initialAuth={authenticated}
      supabaseConfigured={supabaseConfigured}
    />
  );
}
