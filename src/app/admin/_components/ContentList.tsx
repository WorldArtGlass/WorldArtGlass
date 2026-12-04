"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Building2, ExternalLink, Eye, EyeOff, FileText, Pencil, Plus, Search, Trash2, Video, Wrench } from "lucide-react";
import { imageUrl } from "@/lib/media";
import { FilterStat, PageBanner, StatusBadge } from "./decor";
import { deleteContent, reorder } from "@/app/admin/actions";
import { CONTENT, type ContentKind } from "@/lib/admin/fields";
import { card, ErrorText, iconBtn, input, moved, MoveButtons, primary, table, tableWrap, td, th, thead, tr, useAction } from "./ui";

type Item = { slug: string; title: string; published: boolean; image: string | null; video: string | null };

const filters = [
  { key: "all", label: "All pages", icon: FileText, match: () => true },
  { key: "visible", label: "Visible on website", icon: Eye, match: (item: Item) => item.published },
  { key: "hidden", label: "Hidden", icon: EyeOff, match: (item: Item) => !item.published },
  { key: "video", label: "With video", icon: Video, match: (item: Item) => Boolean(item.video) },
];

export default function ContentList({ kind, items }: { kind: ContentKind; items: Item[] }) {
  const { pending, error, run } = useAction();
  const [search, setSearch] = useState("");
  const ids = items.map((item) => `${kind}:${item.slug}`);

  const [status, setStatus] = useState("all");

  const query = search.trim().toLowerCase();
  const match = filters.find((f) => f.key === status)!.match;
  const shown = items.filter((item) => match(item) && (!query || `${item.title} ${item.slug}`.toLowerCase().includes(query)));
  // Reordering only makes sense while the whole list is on screen.
  const canReorder = shown.length === items.length;

  return (
    <>
      <PageBanner
        icon={kind === "project" ? Building2 : Wrench}
        title="Website"
        gold={CONTENT[kind].plural}
        text={`${items.length} pages. The order here is the order on the website.`}
      >
        <Link href={`/admin/content/${kind}/new`} className={primary}>
          <Plus className="h-4 w-4" /> Add {kind}
        </Link>
      </PageBanner>

      <div role="group" aria-label="Filter by status" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {filters.map((f) => (
          <FilterStat key={f.key} icon={f.icon} label={f.label} value={items.filter(f.match).length} active={status === f.key} onClick={() => setStatus(f.key)} />
        ))}
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          className={`${input} !pl-10`}
          placeholder={`Search ${CONTENT[kind].plural.toLowerCase()}...`}
          aria-label={`Search ${CONTENT[kind].plural.toLowerCase()}`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <ErrorText message={error} />

      {shown.length === 0 ? (
        <p className={`${card} py-10 text-center text-sm text-slate-500`}>Nothing found.</p>
      ) : (
        <div className={tableWrap}>
          <table className={table}>
            <thead className={thead}>
              <tr>
                <th scope="col" className={th}>Page</th>
                <th scope="col" className={`${th} max-lg:hidden`}>Address</th>
                <th scope="col" className={`${th} max-sm:hidden`}>Website</th>
                {canReorder && <th scope="col" className={`${th} max-md:hidden`}>Order</th>}
                <th scope="col" className={`${th} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((item, index) => (
                <tr key={item.slug} className={tr}>
                  <td className={td}>
                    <Link href={`/admin/content/${kind}/${item.slug}`} className="group flex items-center gap-3">
                      <span className="relative block h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                        {item.image && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={imageUrl(item.image, 200)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                        )}
                      </span>
                      <span className="line-clamp-2 min-w-32 font-bold text-[#0B1B2B] group-hover:text-[#B8892B]">{item.title}</span>
                    </Link>
                  </td>
                  <td className={`${td} text-xs text-slate-500 max-lg:hidden`}>
                    {CONTENT[kind].path}/{item.slug}
                  </td>
                  <td className={`${td} max-sm:hidden`}>
                    <StatusBadge published={item.published} />
                  </td>
                  {canReorder && (
                    <td className={`${td} whitespace-nowrap max-md:hidden`}>
                      <MoveButtons index={index} total={items.length} disabled={pending} onMove={(step) => run(() => reorder("content_items", moved(ids, index, step)))} />
                    </td>
                  )}
                  <td className={td}>
                    <span className="flex justify-end gap-1.5">
                      <Link href={`/admin/content/${kind}/${item.slug}`} className={iconBtn} aria-label={`Edit ${item.title}`} title="Edit">
                        <Pencil className="h-4 w-4" />
                      </Link>
                      {item.published && (
                        <a href={`${CONTENT[kind].path}/${item.slug}`} target="_blank" className={`${iconBtn} max-sm:hidden`} aria-label={`View ${item.title}`} title="View on website">
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                      <button
                        type="button"
                        className={`${iconBtn} !text-rose-600`}
                        aria-label={`Delete ${item.title}`}
                        title="Delete"
                        disabled={pending}
                        onClick={() => {
                          if (confirm(`Delete "${item.title}"? Its page will be removed from the website.`)) {
                            run(() => deleteContent(kind, item.slug));
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
