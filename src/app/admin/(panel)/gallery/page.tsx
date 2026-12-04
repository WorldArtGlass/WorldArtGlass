import { requireAdmin } from "@/lib/admin/supabase";
import AlbumList from "@/app/admin/_components/AlbumList";

export default async function AdminGalleryPage({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const { supabase } = await requireAdmin();
  const [albums, categories] = await Promise.all([
    supabase
      .from("gallery_projects")
      .select("id, title, location, category, cover_url, published, gallery_media(type)")
      .order("sort_order")
      .order("created_at", { ascending: false }),
    supabase.from("gallery_categories").select("key, label").eq("kind", "album").order("sort_order"),
  ]);
  if (albums.error || categories.error) throw new Error("Could not load the gallery.");

  return (
    <>
      <AlbumList
        startAdding={(await searchParams).new === "1"}
        categories={categories.data}
        albums={albums.data.map((a) => ({
          id: a.id,
          title: a.title,
          location: a.location,
          category: a.category,
          coverUrl: a.cover_url,
          published: a.published,
          photos: a.gallery_media.filter((m) => m.type === "image").length,
          videos: a.gallery_media.filter((m) => m.type === "video").length,
        }))}
      />
    </>
  );
}
