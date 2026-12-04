import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/supabase";
import { isPageKey, type Changes } from "@/lib/pageText";
import PageTextEditor from "@/app/admin/_components/PageTextEditor";

export default async function PageTextPage({ params }: { params: Promise<{ key: string }> }) {
  const { supabase } = await requireAdmin();
  const { key } = await params;
  if (!isPageKey(key)) notFound();

  const { data, error } = await supabase.from("page_content").select("data").eq("page", key).maybeSingle();
  // Never show originals as if they were current: saving them would undo earlier edits.
  if (error) throw new Error(error.message);

  return <PageTextEditor key={key} pageKey={key} saved={(data?.data ?? {}) as Changes} />;
}
