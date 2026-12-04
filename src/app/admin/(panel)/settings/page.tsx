import { requireAdmin } from "@/lib/admin/supabase";
import { DEFAULT_SETTINGS, type SiteSettings } from "@/data/siteSettings";
import SettingsEditor from "@/app/admin/_components/SettingsEditor";

export default async function SettingsPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("site_settings").select("data").maybeSingle();
  // Never show defaults as if they were saved: saving them would overwrite the real values.
  if (error) throw new Error(error.message);

  return <SettingsEditor initial={{ ...DEFAULT_SETTINGS, ...(data?.data as Partial<SiteSettings> | undefined) }} />;
}
