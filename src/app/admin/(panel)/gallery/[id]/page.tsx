import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Images } from "lucide-react";
import { requireAdmin } from "@/lib/admin/supabase";
import AlbumEditor from "@/app/admin/_components/AlbumEditor";
import { PageBanner } from "@/app/admin/_components/decor";
import { bannerBtn } from "@/app/admin/_components/ui-classes";

export default async function AdminAlbumPage({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const [album, categories] = await Promise.all([
    supabase
      .from("gallery_projects")
      .select("id, title, location, category, cover_url, published, gallery_media(id, type, url)")
      .eq("id", id)
      .order("sort_order", { referencedTable: "gallery_media" })
      .maybeSingle(),
    supabase.from("gallery_categories").select("key, label").eq("kind", "album").order("sort_order"),
  ]);
  if (album.error || categories.error) throw new Error("Could not load the album.");
  if (!album.data) notFound();

  const data = album.data;
  return (
    <>
      <PageBanner icon={Images} title={data.title} text={`${data.gallery_media.length} items · ${data.published ? "visible on website" : "hidden"}`}>
        <Link href="/admin/gallery" className={bannerBtn}>
          <ArrowLeft className="h-4 w-4" /> All albums
        </Link>
      </PageBanner>
      <AlbumEditor
        key={data.id}
        categories={categories.data}
        album={{
          id: data.id,
          title: data.title,
          location: data.location,
          category: data.category,
          coverUrl: data.cover_url,
          published: data.published,
          media: data.gallery_media as { id: string; type: "image" | "video"; url: string }[],
        }}
      />
    </>
  );
}
