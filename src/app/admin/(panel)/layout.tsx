import { requireAdmin } from "@/lib/admin/supabase";
import { signOut } from "@/app/admin/actions";
import AdminShell from "@/app/admin/_components/AdminShell";

// Each page also calls requireAdmin: layouts do not re-run on every navigation.
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { supabase, user } = await requireAdmin();
  const { count } = await supabase.from("enquiries").select("*", { count: "exact", head: true }).eq("status", "new");

  return (
    <AdminShell email={user.email ?? ""} newLeads={count ?? 0} logoutAction={signOut}>
      {children}
    </AdminShell>
  );
}
