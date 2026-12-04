"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, Star, Trash2 } from "lucide-react";
import { addAlbumMedia, deleteAlbumMedia, reorder, setAlbumCover, updateAlbum } from "@/app/admin/actions";
import { imageUrl, videoUrl } from "@/lib/media";
import { card, ErrorText, iconBtn, input, Label, moved, panel, primary, UploadBox, useAction } from "./ui";

export type AlbumDetail = {
  id: string;
  title: string;
  location: string;
  category: string;
  coverUrl: string | null;
  published: boolean;
  media: { id: string; type: "image" | "video"; url: string }[];
};

type Props = { album: AlbumDetail; categories: { key: string; label: string }[] };

export default function AlbumEditor({ album, categories }: Props) {
  const { pending, error, run } = useAction();
  const [title, setTitle] = useState(album.title);
  const [location, setLocation] = useState(album.location);
  const [category, setCategory] = useState(album.category);
  const [published, setPublished] = useState(album.published);
  const [saved, setSaved] = useState(false);

  const ids = album.media.map((m) => m.id);
  const toFront = (id: string) => [id, ...ids.filter((other) => other !== id)];
  const icon = iconBtn;

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    run(
      () => updateAlbum(album.id, { title, location, category, published }),
      () => setSaved(true),
    );
  };

  return (
    <>
      <form onSubmit={save} className={`${card} space-y-3`}>
        <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
          <Label text="Title">
            <input className={input} value={title} required maxLength={160} onChange={(e) => setTitle(e.target.value)} />
          </Label>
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            Show on website
          </label>
          <span className="flex items-center gap-3">
            {saved && <span className="text-sm text-emerald-600 font-semibold">Saved</span>}
            <button className={primary} disabled={pending}>
              Save details
            </button>
          </span>
        </div>
      </form>

      <UploadBox
        target={{ type: "album", id: album.id }}
        accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
        multiple
        label="Click or drop photos / videos here (you can select many at once)"
        onUploaded={(file) => addAlbumMedia(album.id, file.fileId)}
      />
      <ErrorText message={error} />

      <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {album.media.map((item, index) => {
          const isCover = item.url === album.coverUrl;
          return (
            <li key={item.id} className={`${panel} overflow-hidden ${isCover ? "!border-2 !border-[#D4AF37]" : ""}`}>
              <div className="relative aspect-square bg-slate-200">
                {item.type === "video" ? (
                  <video src={videoUrl(item.url)} controls preload="metadata" className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imageUrl(item.url, 400)} alt={`Item ${index + 1}`} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                )}
                {isCover && (
                  <span className="absolute top-2 left-2 bg-[#D4AF37] text-[#0B1B2B] text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Cover
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1 p-2">
                <button className={icon} title="Move to first" disabled={pending || index === 0} onClick={() => run(() => reorder("gallery_media", toFront(item.id)))}>
                  <ChevronsLeft className="w-4 h-4" />
                </button>
                <button className={icon} title="Move left" disabled={pending || index === 0} onClick={() => run(() => reorder("gallery_media", moved(ids, index, -1)))}>
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button className={icon} title="Move right" disabled={pending || index === ids.length - 1} onClick={() => run(() => reorder("gallery_media", moved(ids, index, 1)))}>
                  <ChevronRight className="w-4 h-4" />
                </button>
                {item.type === "image" && (
                  <button className={icon} title="Use as cover" disabled={pending || isCover} onClick={() => run(() => setAlbumCover(album.id, item.id))}>
                    <Star className="w-4 h-4 text-[#C5A059]" />
                  </button>
                )}
                <button
                  className={`${icon} ml-auto !text-rose-600`}
                  title="Delete"
                  disabled={pending}
                  onClick={() => {
                    if (confirm("Delete this item? This cannot be undone.")) run(() => deleteAlbumMedia(item.id));
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {album.media.length === 0 && <p className="text-sm text-slate-500">No photos yet. Upload some above.</p>}
    </>
  );
}
