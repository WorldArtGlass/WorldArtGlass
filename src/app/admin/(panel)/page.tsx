import Link from "next/link";
import { ArrowRight, Building2, ChevronRight, Contact, FileText, Images, Inbox, LayoutTemplate, Layers, Plus, Sparkles, Tags, Video, Wrench } from "lucide-react";
import { requireAdmin } from "@/lib/admin/supabase";
import { imageUrl } from "@/lib/media";
import { PageBanner, SoftWave } from "@/app/admin/_components/decor";
import { bannerBtn, panel, primary } from "@/app/admin/_components/ui-classes";
import LeadInsights from "@/app/admin/_components/LeadInsights";

export default async function DashboardHome() {
  const { supabase, user } = await requireAdmin();
  const count = (table: string) => supabase.from(table).select("*", { count: "exact", head: true });

  const [leads, newLeads, albums, media, videos, categories, projects, services, latest] = await Promise.all([
    count("enquiries"),
    count("enquiries").eq("status", "new"),
    count("gallery_projects"),
    count("gallery_media"),
    count("gallery_videos"),
    count("gallery_categories"),
    count("content_items").eq("kind", "project"),
    count("content_items").eq("kind", "service"),
    supabase.from("gallery_projects").select("id, title, location, cover_url").order("created_at", { ascending: false }).order("sort_order").limit(5),
  ]);

  const stats = [
    { label: "New leads", value: newLeads.count, href: "/admin/leads", icon: Inbox, tile: "bg-rose-100 text-rose-600", wave: "text-rose-500" },
    { label: "Photo albums", value: albums.count, href: "/admin/gallery", icon: Images, tile: "bg-amber-100 text-amber-600", wave: "text-amber-500" },
    { label: "Photos in albums", value: media.count, href: "/admin/gallery", icon: Layers, tile: "bg-sky-100 text-sky-600", wave: "text-sky-500" },
    { label: "Site videos", value: videos.count, href: "/admin/videos", icon: Video, tile: "bg-violet-100 text-violet-600", wave: "text-violet-500" },
  ];

  const sections = [
    { label: "Contact Leads", note: `${leads.count ?? 0} enquiries`, text: "Enquiries sent from the website forms.", href: "/admin/leads", icon: Inbox },
    { label: "Photo Albums", note: `${albums.count ?? 0} albums`, text: "Upload site photos, pick covers and change the order.", href: "/admin/gallery", icon: Images },
    { label: "Site Videos", note: `${videos.count ?? 0} videos`, text: "Add execution videos shown on the gallery page.", href: "/admin/videos", icon: Video },
    { label: "Categories", note: `${categories.count ?? 0} filters`, text: "The filter tabs above albums and videos.", href: "/admin/categories", icon: Tags },
    { label: "Page Text & Images", note: "headings, pictures", text: "Headings, paragraphs, cards and banner pictures.", href: "/admin/pages", icon: FileText },
    { label: "Home & Why Us", note: "reviews, FAQs", text: "Reviews, FAQs, estimator rates, clients and home videos.", href: "/admin/highlights", icon: LayoutTemplate },
    { label: "Projects", note: `${projects.count ?? 0} case studies`, text: "Client projects, their photos and results.", href: "/admin/content/project", icon: Building2 },
    { label: "Services", note: `${services.count ?? 0} pages`, text: "Service pages, specifications, FAQs and SEO.", href: "/admin/content/service", icon: Wrench },
    { label: "Contact & Social", note: "all pages", text: "Phone numbers, email, address and social links.", href: "/admin/settings", icon: Contact },
  ];

  const heading = "mb-3 flex items-center gap-2.5 text-lg font-extrabold text-[#0B1B2B]";

  return (
    <>
      <PageBanner icon={Sparkles} title="Welcome" gold="back" text={user.email ?? "Manage your website content."}>
        <Link href="/admin/gallery?new=1" className={primary}>
          <Plus className="h-4 w-4" /> Add album
        </Link>
        <Link href="/admin/videos" className={bannerBtn}>
          <Plus className="h-4 w-4" /> Add video
        </Link>
      </PageBanner>

      <ul className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, href, icon: Icon, tile, wave }) => (
          <li key={label}>
            <Link href={href} className={`${panel} relative flex h-full flex-col items-center gap-2 overflow-hidden p-3 text-center transition hover:-translate-y-0.5 hover:shadow-lg md:flex-row md:gap-4 md:p-5 md:text-left`}>
              <SoftWave className={`h-3/5 w-3/5 ${wave}`} />
              <span className={`relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl md:h-16 md:w-16 ${tile}`}>
                <Icon className="h-6 w-6 md:h-7 md:w-7" strokeWidth={1.8} />
              </span>
              <span className="relative min-w-0">
                <span className="block text-3xl font-extrabold leading-none text-[#0B1B2B] md:text-4xl">{value ?? "–"}</span>
                <span className="mt-1.5 block text-xs text-slate-600 md:text-sm">{label}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <section>
        <h2 className={heading}>
          <Inbox className="h-5 w-5 text-[#D4AF37]" /> Enquiry stats
        </h2>
        <LeadInsights supabase={supabase} />
      </section>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section>
          <h2 className={heading}>
            <Layers className="h-5 w-5 text-[#D4AF37]" /> Website content
          </h2>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {sections.map(({ label, note, text, href, icon: Icon }) => (
              <li key={href}>
                <Link href={href} className={`${panel} group relative flex h-full items-center gap-3 overflow-hidden p-4 transition hover:-translate-y-0.5 hover:border-[#D4AF37]/70 hover:shadow-lg`}>
                  <SoftWave className="h-8 w-2/5 text-[#D4AF37]" />
                  <span className="relative grid h-12 w-12 shrink-0 place-items-center self-start rounded-xl bg-[#0B1B2B] text-[#D4AF37] transition group-hover:bg-[#D4AF37] group-hover:text-[#0B1B2B]">
                    <Icon className="h-6 w-6" strokeWidth={1.8} />
                  </span>
                  <span className="relative min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-extrabold text-[#0B1B2B]">{label}</span>
                      <span className="text-xs text-slate-500">· {note}</span>
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-slate-600">{text}</span>
                  </span>
                  <span className="relative grid h-8 w-8 shrink-0 place-items-center rounded-full border border-slate-100 bg-white text-[#0B1B2B] shadow-md transition group-hover:bg-[#D4AF37]">
                    <ChevronRight className="h-4 w-4" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className={heading}>
            <Images className="h-5 w-5 text-[#D4AF37]" /> Latest albums
          </h2>
          <div className={`${panel} p-4`}>
            <ul className="divide-y divide-slate-100">
              {(latest.data ?? []).map((album) => (
                <li key={album.id}>
                  <Link href={`/admin/gallery/${album.id}`} className="group flex items-center gap-3 py-2.5">
                    <span className="block h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      {album.cover_url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={imageUrl(album.cover_url, 200)} alt="" className="h-full w-full object-cover" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold text-[#0B1B2B] group-hover:text-[#B8892B]">{album.title}</span>
                      <span className="block truncate text-xs text-slate-500">{album.location}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/admin/gallery" className={`${primary} mt-3 w-full`}>
              View all albums <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
