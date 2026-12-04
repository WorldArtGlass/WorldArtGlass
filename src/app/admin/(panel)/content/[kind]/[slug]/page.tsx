import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Building2, Wrench } from "lucide-react";
import { PageBanner } from "@/app/admin/_components/decor";
import { bannerBtn } from "@/app/admin/_components/ui-classes";
import { requireAdmin } from "@/lib/admin/supabase";
import { CONTENT, isContentKind } from "@/lib/admin/fields";
import ContentEditor from "@/app/admin/_components/ContentEditor";

export default async function AdminContentEditPage({ params }: { params: Promise<{ kind: string; slug: string }> }) {
  const { supabase } = await requireAdmin();
  const { kind, slug } = await params;
  if (!isContentKind(kind)) notFound();

  const isNew = slug === "new";
  let data: Record<string, unknown> = {};
  let published = true;

  if (!isNew) {
    const row = await supabase.from("content_items").select("data, published").eq("kind", kind).eq("slug", slug).maybeSingle();
    if (row.error) throw new Error("Could not load content.");
    if (!row.data) notFound();
    data = row.data.data;
    published = row.data.published;
  }

  return (
    <>
      <PageBanner icon={kind === "project" ? Building2 : Wrench} title={isNew ? `New ${kind}` : String(data.title)} text={isNew ? "Fill the details and press Save." : `${CONTENT[kind].path}/${slug}`}>
        <Link href={`/admin/content/${kind}`} className={bannerBtn}>
          <ArrowLeft className="h-4 w-4" /> All {CONTENT[kind].plural.toLowerCase()}
        </Link>
      </PageBanner>
      <ContentEditor key={slug} kind={kind} slug={isNew ? null : slug} data={data} published={published} />
    </>
  );
}
