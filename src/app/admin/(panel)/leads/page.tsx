import { requireAdmin } from "@/lib/admin/supabase";
import LeadsList from "@/app/admin/_components/LeadsList";

export default async function LeadsPage() {
  const { supabase } = await requireAdmin();
  const { data, count, error } = await supabase
    .from("enquiries")
    .select("id, name, phone, email, service, location, area, notes, file_name, source_page, status, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new Error(error.message);

  // Formatted here so server and browser never disagree about the time zone.
  const format = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
  const leads = data.map(({ created_at, ...lead }) => ({ ...lead, received: format.format(new Date(created_at)) }));

  return <LeadsList leads={leads} total={count ?? leads.length} />;
}
