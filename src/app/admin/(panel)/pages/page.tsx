import Link from "next/link";
import { ChevronRight, FileText, Files, PencilLine, TextCursorInput } from "lucide-react";
import { requireAdmin } from "@/lib/admin/supabase";
import { pageFields, PAGES, type PageKey } from "@/lib/pageText";
import { PageBanner, StatCard } from "@/app/admin/_components/decor";
import { panel } from "@/app/admin/_components/ui-classes";

export default async function PagesList() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("page_content").select("page, data");
  if (error) throw new Error(error.message);

  const keys = Object.keys(PAGES) as PageKey[];
  // How many of each page's fields differ from the original wording or picture.
  const changed = Object.fromEntries(
    keys.map((key) => {
      const saved = (data.find((row) => row.page === key)?.data ?? {}) as Record<string, unknown>;
      return [key, pageFields(key).filter((field) => field.name in saved).length];
    }),
  );

  return (
    <>
      <PageBanner icon={FileText} title="Page" gold="Text & Images" text="Headings, paragraphs, cards and pictures of the main pages." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={Files} label="Pages" value={keys.length} />
        <StatCard icon={TextCursorInput} label="Editable items" value={keys.reduce((sum, key) => sum + pageFields(key).length, 0)} />
        <StatCard icon={PencilLine} label="Items changed" value={keys.reduce((sum, key) => sum + changed[key], 0)} />
        <StatCard icon={FileText} label="Pages customised" value={keys.filter((key) => changed[key] > 0).length} />
      </div>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {keys.map((key) => (
          <li key={key}>
            <Link href={`/admin/pages/${key}`} className={`${panel} group flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:border-[#D4AF37] hover:shadow-lg`}>
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#0B1B2B] text-[#D4AF37]">
                <FileText className="h-6 w-6" strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-extrabold text-[#0B1B2B]">{PAGES[key].label}</span>
                <span className="block text-xs text-slate-500">
                  {PAGES[key].path} · {pageFields(key).length} editable items{changed[key] > 0 && ` · ${changed[key]} changed`}
                </span>
              </span>
              <ChevronRight className="h-4 w-4 text-[#0B1B2B]" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
