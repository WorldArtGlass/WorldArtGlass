import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/supabase";
import { isContentKind } from "@/lib/admin/fields";
import ContentList from "@/app/admin/_components/ContentList";

export default async function AdminContentPage({ params }: { params: Promise<{ kind: string }> }) {
  const { supabase } = await requireAdmin();
  const { kind } = await params;
  if (!isContentKind(kind)) notFound();

  const { data, error } = await supabase
    .from("content_items")
    .select("slug, published, title:data->>title, image:data->>heroImage, video:data->>featuredVideo")
    .eq("kind", kind)
    .order("sort_order")
    .order("slug");
  if (error) throw new Error("Could not load content.");

  return <ContentList kind={kind} items={data as unknown as { slug: string; title: string; published: boolean; image: string | null; video: string | null }[]} />;
}
