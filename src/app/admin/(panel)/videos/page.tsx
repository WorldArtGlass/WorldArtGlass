import { requireAdmin } from "@/lib/admin/supabase";
import VideosManager from "@/app/admin/_components/VideosManager";
import { PageBanner } from "@/app/admin/_components/decor";
import { Video } from "lucide-react";

export default async function AdminVideosPage() {
  const { supabase } = await requireAdmin();
  const [videos, categories] = await Promise.all([
    supabase
      .from("gallery_videos")
      .select("id, title, location, category, url, published")
      .order("sort_order")
      .order("created_at", { ascending: false }),
    supabase.from("gallery_categories").select("key, label").eq("kind", "video").order("sort_order"),
  ]);
  if (videos.error || categories.error) throw new Error("Could not load videos.");

  return (
    <>
      <PageBanner icon={Video} title="Site" gold="Videos" text="Execution videos shown on the gallery page." />
      <VideosManager videos={videos.data} categories={categories.data} />
    </>
  );
}
