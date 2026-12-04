import { requireAdmin } from "@/lib/admin/supabase";
import { DEFAULT_HIGHLIGHTS, type Highlights } from "@/data/highlights";
import HighlightsEditor from "@/app/admin/_components/HighlightsEditor";

export default async function HighlightsPage() {
  const { supabase } = await requireAdmin();
  const [saved, videos, projects] = await Promise.all([
    supabase.from("home_content").select("data").maybeSingle(),
    supabase.from("gallery_videos").select("title, url").order("sort_order"),
    supabase.from("content_items").select("slug, title:data->>title").eq("kind", "project").order("sort_order"),
  ]);
  // Never show defaults as if they were saved: saving them would overwrite the real values.
  const error = saved.error ?? videos.error ?? projects.error;
  if (error) throw new Error(error.message);

  return (
    <HighlightsEditor
      initial={{ ...DEFAULT_HIGHLIGHTS, ...(saved.data?.data as Partial<Highlights> | undefined) }}
      videos={videos.data ?? []}
      projects={(projects.data ?? []) as unknown as { slug: string; title: string }[]}
    />
  );
}
