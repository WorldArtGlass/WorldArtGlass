"use client";

import React, { useState } from "react";
import { addVideo, deleteVideo, reorder, updateVideo } from "@/app/admin/actions";
import { videoUrl } from "@/lib/media";
import { Eye, EyeOff, Pencil, Plus, Tags, Trash2, Video, X } from "lucide-react";
import { FilterStat, PageBanner, StatCard, StatusBadge, ViewToggle, type ListView } from "./decor";
import { danger, ErrorText, FilePicker, iconBtn, input, Label, Modal, moved, MoveButtons, panel, primary, secondary, table, tableWrap, td, th, thead, tr, uploadAll, useAction, type UploadState } from "./ui";

export type VideoRow = {
  id: string;
  title: string;
  location: string;
  category: string;
  url: string;
  published: boolean;
};

type Category = { key: string; label: string };
type Details = { title: string; location: string; category: string; published: boolean };

type DetailProps = { value: Details; onChange: (v: Details) => void; categories: Category[]; stacked?: boolean };

function DetailFields({ value, onChange, categories, stacked }: DetailProps) {
  return (
    <div className={`grid gap-3 ${stacked ? "" : "sm:grid-cols-[2fr_1fr_1fr]"}`}>
      <Label text="Title">
        <input className={input} value={value.title} maxLength={160} onChange={(e) => onChange({ ...value, title: e.target.value })} />
      </Label>
      <Label text="Location">
        <input className={input} value={value.location} maxLength={160} onChange={(e) => onChange({ ...value, location: e.target.value })} />
      </Label>
      <Label text="Category">
        <select className={input} value={value.category} onChange={(e) => onChange({ ...value, category: e.target.value })}>
          {categories.map((c) => (
            <option key={c.key} value={c.key}>
              {c.label}
            </option>
          ))}
        </select>
      </Label>
    </div>
  );
}

type ItemProps = { video: VideoRow; index: number; ids: string[]; categories: Category[]; canReorder: boolean };

const filters = [
  { key: "all", label: "All videos", icon: Video, match: () => true },
  { key: "visible", label: "Visible on website", icon: Eye, match: (v: VideoRow) => v.published },
  { key: "hidden", label: "Hidden", icon: EyeOff, match: (v: VideoRow) => !v.published },
];

function useVideo(video: VideoRow, ids: string[], index: number) {
  const { pending, error, run } = useAction();
  const [details, setDetails] = useState<Details>(video);
  const [saved, setSaved] = useState(false);

  return {
    pending,
    error,
    details,
    saved,
    change: (next: Details) => {
      setDetails(next);
      setSaved(false);
    },
    save: () => run(() => updateVideo(video.id, details), () => setSaved(true)),
    move: (step: -1 | 1) => run(() => reorder("gallery_videos", moved(ids, index, step))),
    remove: () => {
      if (confirm(`Delete "${video.title}"? This cannot be undone.`)) run(() => deleteVideo(video.id));
    },
  };
}

function EditFields({ item, categories, stacked }: { item: ReturnType<typeof useVideo>; categories: Category[]; stacked?: boolean }) {
  return (
    <>
      <DetailFields stacked={stacked} value={item.details} categories={categories} onChange={item.change} />
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" checked={item.details.published} onChange={(e) => item.change({ ...item.details, published: e.target.checked })} />
        Show on website
      </label>
    </>
  );
}

function VideoCard({ video, index, ids, categories, canReorder }: ItemProps) {
  const item = useVideo(video, ids, index);

  return (
    <li className={`${panel} flex flex-col overflow-hidden`}>
      <video src={videoUrl(video.url)} controls preload="metadata" className="aspect-video w-full bg-slate-950 object-contain" />
      <div className="space-y-3 p-4">
        <EditFields item={item} categories={categories} stacked />
        <ErrorText message={item.error} />
        <div className="flex flex-wrap items-center gap-2">
          <button className={primary} disabled={item.pending} onClick={item.save}>
            Save
          </button>
          {canReorder && <MoveButtons index={index} total={ids.length} disabled={item.pending} onMove={item.move} />}
          {item.saved && <span className="text-sm text-emerald-600 font-semibold">Saved</span>}
          <button className={`${danger} ml-auto`} disabled={item.pending} onClick={item.remove}>
            Delete
          </button>
        </div>
      </div>
    </li>
  );
}

function VideoTableRow({ video, index, ids, categories, canReorder }: ItemProps) {
  const item = useVideo(video, ids, index);
  const [open, setOpen] = useState(false);

  return (
    <>
      <tr className={tr}>
        <td className={td}>
          <span className="flex items-center gap-3">
            <video src={videoUrl(video.url)} muted preload="metadata" className="h-14 w-20 shrink-0 rounded-lg bg-slate-950 object-cover" />
            <span className="line-clamp-2 min-w-32 font-bold text-[#0B1B2B]">{video.title}</span>
          </span>
        </td>
        <td className={`${td} text-slate-600 max-lg:hidden`}>{categories.find((c) => c.key === video.category)?.label ?? video.category}</td>
        <td className={`${td} text-slate-600 max-xl:hidden`}>{video.location}</td>
        <td className={`${td} max-sm:hidden`}>
          <StatusBadge published={video.published} />
        </td>
        {canReorder && (
          <td className={`${td} whitespace-nowrap max-md:hidden`}>
            <MoveButtons index={index} total={ids.length} disabled={item.pending} onMove={item.move} />
          </td>
        )}
        <td className={td}>
          <span className="flex justify-end gap-1.5">
            <button type="button" className={iconBtn} aria-expanded={open} aria-label={`Edit ${video.title}`} title="Edit" onClick={() => setOpen((value) => !value)}>
              {open ? <X className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
            </button>
            <button type="button" className={`${iconBtn} !text-rose-600`} aria-label={`Delete ${video.title}`} title="Delete" disabled={item.pending} onClick={item.remove}>
              <Trash2 className="h-4 w-4" />
            </button>
          </span>
        </td>
      </tr>
      {(open || item.error) && (
        <tr className="bg-slate-50">
          <td colSpan={6} className="space-y-3 px-4 py-4">
            {open && (
              <>
                <video src={videoUrl(video.url)} controls preload="metadata" className="max-h-64 rounded-lg bg-slate-950" />
                <EditFields item={item} categories={categories} />
                <div className="flex items-center gap-3">
                  <button type="button" className={primary} disabled={item.pending} onClick={item.save}>
                    Save
                  </button>
                  {item.saved && <span className="text-sm text-emerald-600 font-semibold">Saved</span>}
                </div>
              </>
            )}
            <ErrorText message={item.error} />
          </td>
        </tr>
      )}
    </>
  );
}

export default function VideosManager({ videos, categories }: { videos: VideoRow[]; categories: Category[] }) {
  const empty: Details = { title: "", location: "Hyderabad, Telangana", category: categories[0]?.key ?? "", published: true };
  const [draft, setDraft] = useState<Details>(empty);
  const [view, setView] = useState<ListView>("table");
  const ids = videos.map((v) => v.id);
  const [status, setStatus] = useState("all");
  const shown = videos.filter(filters.find((f) => f.key === status)!.match);
  // Reordering only makes sense while the whole list is on screen.
  const canReorder = shown.length === videos.length;
  const [files, setFiles] = useState<File[]>([]);
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [states, setStates] = useState<(UploadState | undefined)[]>([]);
  const percent = states[0]?.percent ?? 0;
  const [progress, setProgress] = useState("");
  const [addError, setAddError] = useState("");
  const ready = draft.title.trim() !== "" && files.length > 0;

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready || adding) return;
    setAdding(true);
    setAddError("");
    setProgress("");
    setStates([]);
    const { failures, summary } = await uploadAll(files, { type: "videos" }, (file) => addVideo(draft, file.fileId), setProgress, (index, state) =>
      setStates((current) => Object.assign([...current], { [index]: state })),
    );
    if (failures.length) {
      // Stays in the popup, with the file still chosen, so it can be retried.
      setProgress("");
      setAddError(failures.join("\n"));
    } else {
      setDraft(empty);
      setFiles([]);
      setProgress(summary);
      setOpen(false);
    }
    setStates([]);
    setAdding(false);
  };

  return (
    <>
      <PageBanner icon={Video} title="Site" gold="Videos" text="Execution videos shown on the gallery page.">
        <button
          type="button"
          className={primary}
          onClick={() => {
            setProgress("");
            setOpen(true);
          }}
        >
          <Plus className="h-4 w-4" /> New video
        </button>
      </PageBanner>

      <div role="group" aria-label="Filter by status" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {filters.map((f) => (
          <FilterStat key={f.key} icon={f.icon} label={f.label} value={videos.filter(f.match).length} active={status === f.key} onClick={() => setStatus(f.key)} />
        ))}
        <StatCard icon={Tags} label="Categories in use" value={new Set(videos.map((v) => v.category)).size} />
      </div>

      {!open && progress && (
        <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {progress}
        </p>
      )}

      {open && (
        <Modal title="New video" locked={adding} onClose={() => setOpen(false)}>
          <form onSubmit={add}>
            <fieldset disabled={adding} className="min-w-0 space-y-4">
              <DetailFields value={draft} onChange={setDraft} categories={categories} />
              <FilePicker
                wide
                files={files}
                states={states}
                onChange={setFiles}
                accept="video/mp4,video/webm"
                disabled={adding}
                label="Click or drag the video file here (MP4 or WebM, max 100 MB)"
              />
              {adding && (
                <div className="space-y-1">
                  <p role="status" className="flex justify-between gap-3 text-xs text-slate-600">
                    <span className="min-w-0 truncate">{progress || "Starting upload..."}</span>
                    <span className="shrink-0 font-bold">{percent < 100 ? `${percent}%` : "Saving..."}</span>
                  </p>
                  <progress className="block h-2 w-full accent-[#D4AF37]" max={100} value={percent} aria-label="Upload progress" />
                  <p className="text-xs text-slate-500">Please keep this page open.</p>
                </div>
              )}
              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
                {!ready && <span className="mr-auto text-sm text-slate-500">Enter a title and choose a video file.</span>}
                <button type="button" className={secondary} onClick={() => setOpen(false)}>
                  Cancel
                </button>
                <button className={primary} disabled={!ready}>
                  {adding ? "Adding..." : "Add video"}
                </button>
              </div>
            </fieldset>
            {addError && (
              <div className="mt-3">
                <ErrorText message={addError} />
              </div>
            )}
          </form>
        </Modal>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-slate-500">
          Showing {shown.length} of {videos.length}
          {!canReorder && " · choose All videos to change the order"}
        </p>
        <ViewToggle view={view} onChange={setView} />
      </div>

      {view === "table" ? (
        <div className={tableWrap}>
          <table className={table}>
            <thead className={thead}>
              <tr>
                <th scope="col" className={th}>Video</th>
                <th scope="col" className={`${th} max-lg:hidden`}>Category</th>
                <th scope="col" className={`${th} max-xl:hidden`}>Location</th>
                <th scope="col" className={`${th} max-sm:hidden`}>Website</th>
                {canReorder && <th scope="col" className={`${th} max-md:hidden`}>Order</th>}
                <th scope="col" className={`${th} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((video) => (
                <VideoTableRow key={video.id} video={video} index={ids.indexOf(video.id)} ids={ids} categories={categories} canReorder={canReorder} />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <ul className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
          {shown.map((video) => (
            <VideoCard key={video.id} video={video} index={ids.indexOf(video.id)} ids={ids} categories={categories} canReorder={canReorder} />
          ))}
        </ul>
      )}
    </>
  );
}
