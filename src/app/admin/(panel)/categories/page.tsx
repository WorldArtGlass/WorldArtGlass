import { requireAdmin } from "@/lib/admin/supabase";
import CategoriesManager from "@/app/admin/_components/CategoriesManager";
import { PageBanner, StatCard } from "@/app/admin/_components/decor";
import { CircleOff, Images, Tags, Video } from "lucide-react";

export default async function AdminCategoriesPage() {
  const { supabase } = await requireAdmin();
  const [categories, albums, videos] = await Promise.all([
    supabase.from("gallery_categories").select("kind, key, label").order("sort_order"),
    supabase.from("gallery_projects").select("category"),
    supabase.from("gallery_videos").select("category"),
  ]);
  if (categories.error || albums.error || videos.error) throw new Error("Could not load categories.");

  const list = (kind: "album" | "video", used: { category: string }[]) =>
    categories.data
      .filter((c) => c.kind === kind)
      .map((c) => ({ key: c.key, label: c.label, count: used.filter((item) => item.category === c.key).length }));

  const albumFilters = list("album", albums.data);
  const videoFilters = list("video", videos.data);
  const unused = [...albumFilters, ...videoFilters].filter((c) => c.count === 0).length;

  return (
    <>
      <PageBanner icon={Tags} title="Gallery" gold="Categories" text="The filter tabs visitors see above albums and videos." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={Images} label="Album filters" value={albumFilters.length} />
        <StatCard icon={Video} label="Video filters" value={videoFilters.length} />
        <StatCard icon={CircleOff} label="Empty filters" value={unused} />
        <StatCard icon={Tags} label="Albums and videos sorted" value={albums.data.length + videos.data.length} />
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <CategoriesManager kind="album" heading="Photo album filters" categories={albumFilters} />
        <CategoriesManager kind="video" heading="Video filters" categories={videoFilters} />
      </div>
    </>
  );
}
