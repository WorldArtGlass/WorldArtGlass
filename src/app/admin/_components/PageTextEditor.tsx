"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronLeft, ExternalLink, FileText, Plus, RotateCcw, Trash2 } from "lucide-react";
import { confirmPageUpload, savePage } from "@/app/admin/actions";
import { IMAGE_TYPES, VIDEO_TYPES } from "@/lib/admin/limits";
import { imageUrl, videoUrl } from "@/lib/media";
import { pageFields, PAGES, type Changes, type Column, type PageField, type PageKey } from "@/lib/pageText";
import { PageBanner } from "./decor";
import { bannerBtn, card, ErrorText, iconBtn, input, Label, moved, MoveButtons, primary, secondary, UploadBox, useAction } from "./ui";

/** A card being edited. `_key` keeps inputs with their card; the server drops it. */
type Row = { _key: number } & Record<string, string | number>;
type Values = Record<string, string | Row[]>;

const MAX_ROWS = 20;

function Media({ type, value, onChange }: { type: "image" | "video"; value: string; onChange: (url: string) => void }) {
  return (
    <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
      {!value ? (
        <p className="grid aspect-video place-items-center rounded-xl bg-slate-100 text-xs text-slate-500">No file chosen</p>
      ) : type === "image" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl(value, 640)} alt="" className="aspect-video w-full rounded-xl bg-slate-100 object-cover" />
      ) : (
        <video key={value} src={videoUrl(value)} controls preload="metadata" className="aspect-video w-full rounded-xl bg-black object-contain" />
      )}
      <UploadBox
        target={{ type: "page" }}
        accept={Object.keys(type === "video" ? VIDEO_TYPES : IMAGE_TYPES).join(",")}
        label={type === "video" ? "Upload a new video" : "Upload a new picture"}
        onUploaded={async (file) => {
          const result = await confirmPageUpload(file.fileId);
          if ("url" in result) onChange(result.url);
          return result;
        }}
      />
    </div>
  );
}

function Control({ type, label, value, onChange }: { type: string; label: string; value: string; onChange: (value: string) => void }) {
  if (type === "image" || type === "video") {
    return (
      <div>
        <span className="mb-1 block text-xs font-semibold text-slate-600">{label}</span>
        <Media type={type} value={value} onChange={onChange} />
      </div>
    );
  }
  return (
    <Label text={label}>
      {type === "text" ? (
        <input className={input} value={value} maxLength={300} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <textarea className={input} value={value} maxLength={2000} rows={type === "lines" ? 6 : 3} onChange={(e) => onChange(e.target.value)} />
      )}
    </Label>
  );
}

export default function PageTextEditor({ pageKey, saved }: { pageKey: PageKey; saved: Changes }) {
  const page = PAGES[pageKey];
  const { pending, error, run } = useAction();
  const [done, setDone] = useState(false);
  const [values, setValues] = useState<Values>(() =>
    Object.fromEntries(
      pageFields(pageKey).map((field) => {
        const current = saved[field.name] ?? field.value;
        return [field.name, Array.isArray(current) ? current.map((row, i) => ({ ...row, _key: i })) : current];
      }),
    ),
  );

  const set = (name: string, update: (current: Values[string]) => Values[string]) => {
    setDone(false);
    setValues((current) => ({ ...current, [name]: update(current[name]) }));
  };

  const restore = (field: PageField) =>
    set(field.name, () => (field.type === "items" ? field.value.map((row, i) => ({ ...row, _key: i })) : field.value));

  const changed = (field: PageField) => {
    const current = values[field.name];
    return field.type === "items"
      ? JSON.stringify((current as Row[]).map((row) => Object.fromEntries(field.columns.map((c) => [c.name, row[c.name] ?? ""])))) !== JSON.stringify(field.value)
      : current !== field.value;
  };

  const cards = (field: PageField & { type: "items" }) => {
    const rows = values[field.name] as Row[];
    const ids = rows.map((row) => String(row._key));
    const change = (update: (rows: Row[]) => Row[]) => set(field.name, (current) => update(current as Row[]));
    const edit = (id: number, column: Column, value: string) => change((all) => all.map((row) => (row._key === id ? { ...row, [column.name]: value } : row)));

    return (
      <div className="space-y-3">
        <span className="block text-xs font-semibold text-slate-600">{field.label}</span>
        {rows.map((row, index) => (
          <div key={row._key} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-[#0B1B2B]">#{index + 1}</span>
              <span className="flex gap-1.5">
                <MoveButtons index={index} total={rows.length} onMove={(step) => change((all) => moved(ids, index, step).map((id) => all.find((r) => String(r._key) === id)!))} />
                <button type="button" className={`${iconBtn} !text-rose-600`} aria-label={`Remove ${index + 1}`} title="Remove" onClick={() => change((all) => all.filter((r) => r._key !== row._key))}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </span>
            </div>
            {field.columns.map((column) => (
              <Control key={column.name} type={column.type} label={column.label} value={String(row[column.name] ?? "")} onChange={(value) => edit(row._key, column, value)} />
            ))}
          </div>
        ))}
        <button
          type="button"
          className={secondary}
          disabled={rows.length >= MAX_ROWS}
          onClick={() => change((all) => [...all, { _key: Math.max(-1, ...all.map((r) => r._key)) + 1 }])}
        >
          <Plus className="h-4 w-4" /> Add
        </button>
      </div>
    );
  };

  return (
    <>
      <PageBanner icon={FileText} title={page.label} gold="page" text="Change what you need, then save. A box left empty goes back to the original.">
        <Link href="/admin/pages" className={bannerBtn}>
          <ChevronLeft className="h-4 w-4" /> All pages
        </Link>
        <a href={page.path} target="_blank" className={bannerBtn}>
          <ExternalLink className="h-4 w-4" /> View page
        </a>
      </PageBanner>

      <p className="text-sm text-slate-600">
        Words in curly brackets such as {"{years}"} or {"{gstin}"} are filled in automatically from your other settings.
      </p>

      <form
        className="space-y-3"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setDone(false);
          run(
            () => savePage(pageKey, values),
            () => setDone(true),
          );
        }}
      >
        {page.sections.map((section, i) => (
          <details key={section.title} className={card} open={i === 0}>
            <summary className="cursor-pointer text-lg font-extrabold text-[#0B1B2B]">{section.title}</summary>
            <div className="mt-3 space-y-4">
              {section.fields.map((field) => (
                <div key={field.name}>
                  {field.type === "items" ? (
                    cards(field)
                  ) : (
                    <Control type={field.type} label={field.label} value={values[field.name] as string} onChange={(value) => set(field.name, () => value)} />
                  )}
                  {changed(field) && (
                    <button type="button" className="mt-1 inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[#B8892B] hover:underline" onClick={() => restore(field)}>
                      <RotateCcw className="h-3 w-3" /> Use original
                    </button>
                  )}
                </div>
              ))}
            </div>
          </details>
        ))}

        <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur">
          <div className="mr-auto min-w-0">
            <ErrorText message={error} />
            {done && (
              <p role="status" className="flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Saved. The website is updated.
              </p>
            )}
          </div>
          <button className={primary} disabled={pending}>
            {pending ? "Saving..." : "Save page"}
          </button>
        </div>
      </form>
    </>
  );
}
