"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ImageOff, Images, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { addAlbumMedia, createAlbum, deleteAlbum, reorder, updateAlbum } from "@/app/admin/actions";
import { imageUrl } from "@/lib/media";
import { FilterStat, PageBanner, StatusBadge, ViewToggle, type ListView } from "./decor";
import { card, ErrorText, FilePicker, iconBtn, input, Label, Modal, moved, MoveButtons, panel, primary, secondary, table, tableWrap, td, th, thead, tr, uploadAll, useAction, type UploadState } from "./ui";

export type AlbumSummary = {
  id: string;
  title: string;
  location: string;
  category: string;
  coverUrl: string | null;
  published: boolean;
  photos: number;
  videos: number;
};

type Category = { key: string; label: string };
type Props = { albums: AlbumSummary[]; categories: Category[]; startAdding?: boolean };

const filters = [
  { key: "all", label: "All albums", icon: Images, match: () => true },
  { key: "visible", label: "Visible on website", icon: Eye, match: (a: AlbumSummary) => a.published && a.photos + a.videos > 0 },
  { key: "hidden", label: "Hidden", icon: EyeOff, match: (a: AlbumSummary) => !a.published },
  { key: "empty", label: "Without photos", icon: ImageOff, match: (a: AlbumSummary) => a.photos + a.videos === 0 },
];

export default function AlbumList({ albums, categories, startAdding = false }: Props) {
  const router = useRouter();
  const { pending, error, run } = useAction();
  const [adding, setAdding] = useState(startAdding);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [view, setView] = useState<ListView>("table");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("Hyderabad");
  const [category, setCategory] = useState(categories[0]?.key ?? "");

  const [files, setFiles] = useState<File[]>([]);
  const [creating, setCreating] = useState(false);
  const [progress, setProgress] = useState("");
  const [states, setStates] = useState<(UploadState | undefined)[]>([]);
  const [createError, setCreateError] = useState("");
  // Set when the album was saved but some of its files were not.
  const [partialId, setPartialId] = useState("");

  const overall = files.length ? Math.round(files.reduce((sum, _, i) => sum + (states[i]?.percent ?? 0), 0) / files.length) : 0;

  const query = search.trim().toLowerCase();
  const match = filters.find((f) => f.key === status)!.match;
  const shown = albums.filter(
    (a) => match(a) && (!categoryFilter || a.category === categoryFilter) && (!query || `${a.title} ${a.location}`.toLowerCase().includes(query)),
  );
  // Reordering only makes sense while the whole list is on screen.
  const canReorder = shown.length === albums.length;
  const labelOf = (key: string) => categories.find((c) => c.key === key)?.label ?? key;

  const togglePublished = (album: AlbumSummary) => run(() => updateAlbum(album.id, { ...album, published: !album.published }));
  const move = (index: number, step: -1 | 1) => run(() => reorder("gallery_projects", moved(albums.map((a) => a.id), index, step)));
  const remove = (album: AlbumSummary) => {
    if (confirm(`Delete "${album.title}" and its photos? This cannot be undone.`)) run(() => deleteAlbum(album.id));
  };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creating) return;
    setCreating(true);
    setCreateError("");
    setPartialId("");
    setStates([]);
    try {
      const result = await createAlbum({ title, location, category, published: true });
      if (result.error !== undefined) {
        setCreateError(result.error);
      } else {
        const { failures } = await uploadAll(files, { type: "album", id: result.id }, (file) => addAlbumMedia(result.id, file.fileId), setProgress, (index, state) =>
          setStates((current) => Object.assign([...current], { [index]: state })),
        );
        // Stays "creating" while the album page opens, so it can't be added twice.
        if (!failures.length) return router.push(`/admin/gallery/${result.id}`);
        // The album exists now: clear the form so a retry doesn't create a copy.
        setTitle("");
        setFiles([]);
        setPartialId(result.id);
        setCreateError(failures.join("\n"));
      }
    } catch {
      setCreateError("Could not reach the server. Check your connection and try again.");
    }
    setProgress("");
    setStates([]);
    setCreating(false);
  };

  return (
    <>
      <PageBanner icon={Images} title="Photo" gold="Albums" text="An album shows on the website once it is visible and has a photo or video.">
        <button type="button" className={primary} onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4" /> New album
        </button>
      </PageBanner>

      {adding && (
        <Modal title="New album" locked={creating} onClose={() => setAdding(false)}>
          <form onSubmit={create}>
            <fieldset disabled={creating} className="min-w-0 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label text="New album title">
                    <input className={input} value={title} required autoFocus maxLength={160} placeholder="e.g. Frameless shower cubicle, Jubilee Hills" onChange={(e) => setTitle(e.target.value)} />
                  </Label>
                </div>
                <Label text="Location">
                  <input className={input} value={location} maxLength={160} onChange={(e) => setLocation(e.target.value)} />
                </Label>
                <Label text="Category">
                  <select className={input} value={category} onChange={(e) => setCategory(e.target.value)}>
                    {categories.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </Label>
              </div>
              <FilePicker
                wide
                files={files}
                states={states}
                onChange={setFiles}
                accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
                multiple
                disabled={creating}
                label="Click or drag photos / videos here (you can select many at once)"
              />
              {creating && files.length > 0 && (
                <div className="space-y-1">
                  <p role="status" className="flex justify-between gap-3 text-xs text-slate-600">
                    <span className="min-w-0 truncate">{progress || "Creating album..."}</span>
                    <span className="shrink-0 font-bold">{overall}%</span>
                  </p>
                  <progress className="block h-2 w-full accent-[#D4AF37]" max={100} value={overall} aria-label="Total upload progress" />
                  <p className="text-xs text-slate-500">Please keep this page open.</p>
                </div>
              )}
              <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
                <button type="button" className={secondary} onClick={() => setAdding(false)}>
                  Cancel
                </button>
                <button className={primary}>
                  {creating ? "Adding..." : files.length ? `Add album (${files.length} ${files.length === 1 ? "file" : "files"})` : "Add album"}
                </button>
              </div>
            </fieldset>
            {createError && (
              <div className="mt-3 space-y-2">
                <ErrorText message={createError} />
                {partialId && (
                  <Link href={`/admin/gallery/${partialId}`} className="text-sm font-semibold underline">
                    The album was created. Open it to add the remaining files.
                  </Link>
                )}
              </div>
            )}
          </form>
        </Modal>
      )}

      <div role="group" aria-label="Filter by status" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {filters.map((f) => (
          <FilterStat key={f.key} icon={f.icon} label={f.label} value={albums.filter(f.match).length} active={status === f.key} onClick={() => setStatus(f.key)} />
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 basis-60">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input type="search" className={`${input} !pl-10`} placeholder="Search albums..." aria-label="Search albums" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className={`${input} sm:!w-64`} aria-label="Filter by category" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="">All categories ({albums.length})</option>
          {categories.map((c) => (
            <option key={c.key} value={c.key}>
              {c.label} ({albums.filter((a) => a.category === c.key).length})
            </option>
          ))}
        </select>
      </div>

      <ErrorText message={error} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-slate-500">
          Showing {shown.length} of {albums.length}
          {!canReorder && " · clear the filters to change the order"}
        </p>
        <ViewToggle view={view} onChange={setView} />
      </div>

      {view === "table" && shown.length > 0 && (
        <div className={tableWrap}>
          <table className={table}>
            <thead className={thead}>
              <tr>
                <th scope="col" className={th}>Album</th>
                <th scope="col" className={`${th} max-lg:hidden`}>Category</th>
                <th scope="col" className={`${th} max-xl:hidden`}>Location</th>
                <th scope="col" className={`${th} max-md:hidden`}>Photos</th>
                <th scope="col" className={`${th} max-sm:hidden`}>Website</th>
                {canReorder && <th scope="col" className={`${th} max-md:hidden`}>Order</th>}
                <th scope="col" className={`${th} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((album, index) => (
                <tr key={album.id} className={tr}>
                  <td className={td}>
                    <Link href={`/admin/gallery/${album.id}`} className="group flex items-center gap-3">
                      <span className="relative block h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                        {album.coverUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={imageUrl(album.coverUrl, 200)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                        )}
                      </span>
                      <span className="line-clamp-2 min-w-32 font-bold text-[#0B1B2B] group-hover:text-[#B8892B]">{album.title}</span>
                    </Link>
                  </td>
                  <td className={`${td} text-slate-600 max-lg:hidden`}>{labelOf(album.category)}</td>
                  <td className={`${td} text-slate-600 max-xl:hidden`}>{album.location}</td>
                  <td className={`${td} whitespace-nowrap text-slate-600 max-md:hidden`}>
                    {album.photos}
                    {album.videos > 0 && ` + ${album.videos} video${album.videos > 1 ? "s" : ""}`}
                  </td>
                  <td className={`${td} max-sm:hidden`}>
                    <button
                      type="button"
                      className="cursor-pointer disabled:opacity-50"
                      disabled={pending}
                      title={album.published ? "Click to hide from website" : "Click to show on website"}
                      onClick={() => togglePublished(album)}
                    >
                      <StatusBadge published={album.published} />
                    </button>
                  </td>
                  {canReorder && (
                    <td className={`${td} whitespace-nowrap max-md:hidden`}>
                      <MoveButtons index={index} total={shown.length} disabled={pending} onMove={(step) => move(index, step)} />
                    </td>
                  )}
                  <td className={td}>
                    <span className="flex justify-end gap-1.5">
                      <Link href={`/admin/gallery/${album.id}`} className={iconBtn} aria-label={`Edit ${album.title}`} title="Edit photos">
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        className={`${iconBtn} !text-rose-600`}
                        aria-label={`Delete ${album.title}`}
                        title="Delete album"
                        disabled={pending}
                        onClick={() => remove(album)}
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

      {view === "grid" && (
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((album, index) => (
          <li key={album.id} className={`${panel} flex flex-col overflow-hidden transition hover:border-[#D4AF37] hover:shadow-lg`}>
            <Link href={`/admin/gallery/${album.id}`} className="relative block aspect-[4/3] bg-slate-200">
              {album.coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl(album.coverUrl, 600)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <span className="grid h-full w-full place-items-center text-slate-400">
                  <ImageOff className="h-8 w-8" />
                </span>
              )}
              <StatusBadge published={album.published} className="absolute left-2.5 top-2.5" />
              <span className="absolute bottom-2.5 right-2.5 rounded-full bg-[#0B1B2B]/85 px-2.5 py-1 text-[11px] font-bold text-white">
                {album.photos} photos{album.videos > 0 && ` · ${album.videos} video${album.videos > 1 ? "s" : ""}`}
              </span>
            </Link>

            <div className="flex flex-1 flex-col gap-3 p-3.5">
              <div className="flex-1">
                <p className="line-clamp-2 font-bold leading-snug text-[#0B1B2B]">{album.title}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {labelOf(album.category)} · {album.location}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                <Link href={`/admin/gallery/${album.id}`} className={`${primary} !px-3 !py-2`}>
                  <Pencil className="h-4 w-4" /> Edit
                </Link>
                <button
                  type="button"
                  className={`${secondary} !px-3 !py-2`}
                  disabled={pending}
                  onClick={() => togglePublished(album)}
                >
                  {album.published ? "Hide" : "Show"}
                </button>
                <span className="ml-auto flex items-center gap-1">
                  {canReorder && (
                    <MoveButtons
                      index={index}
                      total={shown.length}
                      disabled={pending}
                      onMove={(step) => move(index, step)}
                    />
                  )}
                  <button
                    type="button"
                    className={`${iconBtn} !text-rose-600`}
                    aria-label={`Delete ${album.title}`}
                    title="Delete album"
                    disabled={pending}
                    onClick={() => remove(album)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>
      )}
      {shown.length === 0 && <p className={`${card} py-10 text-center text-sm text-slate-500`}>No albums match these filters.</p>}
    </>
  );
}
