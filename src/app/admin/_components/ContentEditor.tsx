"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Trash2 } from "lucide-react";
import { confirmContentUpload, saveContent } from "@/app/admin/actions";
import { CONTENT, type ContentKind, type Field } from "@/lib/admin/fields";
import { IMAGE_TYPES, VIDEO_TYPES } from "@/lib/admin/limits";
import { imageUrl, videoUrl } from "@/lib/media";
import { card, ErrorText, input, Label, moved, primary, secondary, UploadBox, useAction } from "./ui";

type Data = Record<string, unknown>;
type Props = { kind: ContentKind; slug: string | null; data: Data; published: boolean };

const separator = (type: Field["type"]) => (type === "paragraphs" ? "\n\n" : "\n");
const isList = (type: Field["type"]) => type === "strings" || type === "paragraphs";

/** Lists of text are edited as one textarea, split again on save. */
function toForm(kind: ContentKind, data: Data): Data {
  const form = { ...data };
  for (const f of CONTENT[kind].fields) {
    if (isList(f.type)) form[f.name] = ((data[f.name] as string[]) ?? []).join(separator(f.type));
  }
  return form;
}

function fromForm(kind: ContentKind, form: Data): Data {
  const data = { ...form };
  for (const f of CONTENT[kind].fields) {
    if (isList(f.type)) {
      data[f.name] = String(form[f.name] ?? "")
        .split(f.type === "paragraphs" ? /\n\s*\n/ : /\n/)
        .map((line) => line.trim())
        .filter(Boolean);
    }
  }
  return data;
}

type FieldProps = {
  kind: ContentKind;
  field: Field;
  value: unknown;
  onChange: (update: (previous: unknown) => unknown) => void;
};

function MediaUpload({ kind, video, multiple, onUrl }: { kind: ContentKind; video?: boolean; multiple?: boolean; onUrl: (url: string) => void }) {
  return (
    <UploadBox
      target={{ type: "content", kind }}
      accept={Object.keys(video ? VIDEO_TYPES : IMAGE_TYPES).join(",")}
      multiple={multiple}
      label={video ? "Upload video" : multiple ? "Upload images" : "Upload image"}
      onUploaded={async (file) => {
        const result = await confirmContentUpload(kind, file.fileId);
        if ("url" in result) onUrl(result.url);
        return result;
      }}
    />
  );
}

function FieldInput({ kind, field, value, onChange }: FieldProps) {
  const set = (next: unknown) => onChange(() => next);

  switch (field.type) {
    case "text":
      return (
        <Label text={field.label}>
          <input className={input} value={String(value ?? "")} onChange={(e) => set(e.target.value)} />
        </Label>
      );
    case "textarea":
    case "strings":
    case "paragraphs": {
      const hint = field.type === "strings" ? " (one per line)" : field.type === "paragraphs" ? " (blank line between paragraphs)" : "";
      return (
        <Label text={field.label + hint}>
          <textarea className={input} rows={field.type === "textarea" ? 3 : 7} value={String(value ?? "")} onChange={(e) => set(e.target.value)} />
        </Label>
      );
    }
    case "select":
      return (
        <Label text={field.label}>
          <select className={input} value={String(value ?? field.options[0][0])} onChange={(e) => set(e.target.value)}>
            {field.options.map(([option, label]) => (
              <option key={option} value={option}>
                {label}
              </option>
            ))}
          </select>
        </Label>
      );
    case "image":
    case "video": {
      const url = String(value ?? "");
      const video = field.type === "video";
      return (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-600">{field.label}</p>
          {url &&
            (video ? (
              <video src={videoUrl(url)} controls preload="metadata" className="max-h-56 rounded-lg bg-slate-900" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageUrl(url, 600)} alt="" className="max-h-56 rounded-lg border border-slate-200" />
            ))}
          {url && !field.required && (
            <button type="button" className={secondary} onClick={() => set("")}>
              Remove
            </button>
          )}
          <MediaUpload kind={kind} video={video} onUrl={set} />
        </div>
      );
    }
    case "images": {
      const urls = (value as string[]) ?? [];
      return (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-600">{field.label}</p>
          <ul className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {urls.map((url, i) => (
              <li key={`${url}-${i}`} className="border border-slate-200 rounded-lg overflow-hidden bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageUrl(url, 300)} alt="" className="aspect-square w-full object-cover" />
                <div className="flex justify-between p-1">
                  <button type="button" title="Move left" disabled={i === 0} className="p-1 cursor-pointer disabled:opacity-30" onClick={() => set(moved(urls, i, -1))}>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button type="button" title="Remove" className="p-1 text-rose-600 cursor-pointer" onClick={() => set(urls.filter((_, j) => j !== i))}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <MediaUpload kind={kind} multiple onUrl={(url) => onChange((prev) => [...((prev as string[]) ?? []), url])} />
        </div>
      );
    }
    case "rows": {
      const rows = (value as Record<string, string>[]) ?? [];
      return (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-600">{field.label}</p>
          {rows.map((row, i) => (
            <div key={i} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto] items-start border-b border-slate-100 pb-2">
              {field.columns.map((column) => (
                <textarea
                  key={column.name}
                  className={input}
                  rows={2}
                  placeholder={column.label}
                  aria-label={column.label}
                  value={row[column.name] ?? ""}
                  onChange={(e) => set(rows.map((r, j) => (j === i ? { ...r, [column.name]: e.target.value } : r)))}
                />
              ))}
              <button type="button" title="Remove row" className="p-2 text-rose-600 cursor-pointer" onClick={() => set(rows.filter((_, j) => j !== i))}>
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button type="button" className={secondary} onClick={() => set([...rows, {}])}>
            Add row
          </button>
        </div>
      );
    }
    case "group": {
      const group = (value as Record<string, string>) ?? {};
      return (
        <fieldset className="space-y-2 border border-slate-200 rounded-xl p-3">
          <legend className="text-xs font-semibold text-slate-600 px-1">{field.label}</legend>
          {field.columns.map((column) => (
            <Label key={column.name} text={column.label}>
              <input className={input} value={group[column.name] ?? ""} onChange={(e) => set({ ...group, [column.name]: e.target.value })} />
            </Label>
          ))}
        </fieldset>
      );
    }
  }
}

export default function ContentEditor({ kind, slug, data, published }: Props) {
  const router = useRouter();
  const { pending, error, run } = useAction();
  const [form, setForm] = useState<Data>(() => toForm(kind, data));
  const [visible, setVisible] = useState(published);
  const [saved, setSaved] = useState(false);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    run(async () => {
      const result = await saveContent(kind, slug, fromForm(kind, form), visible);
      if ("slug" in result) {
        setSaved(true);
        if (!slug) router.replace(`/admin/content/${kind}/${result.slug}`);
      }
      return result;
    });
  };

  return (
    <form onSubmit={save} className={`${card} space-y-5`}>
      {CONTENT[kind].fields.map((field) => (
        <FieldInput
          key={field.name}
          kind={kind}
          field={field}
          value={form[field.name]}
          onChange={(update) => {
            setSaved(false);
            setForm((current) => ({ ...current, [field.name]: update(current[field.name]) }));
          }}
        />
      ))}

      <div className="sticky bottom-0 -mx-4 sm:-mx-5 -mb-4 sm:-mb-5 bg-white border-t border-slate-200 rounded-b-2xl p-4 space-y-2">
        <ErrorText message={error} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} />
            Show on website
          </label>
          <span className="flex items-center gap-3">
            {saved && <span className="text-sm text-emerald-600 font-semibold">Saved</span>}
            <button className={primary} disabled={pending}>
              {pending ? "Saving..." : "Save"}
            </button>
          </span>
        </div>
      </div>
    </form>
  );
}
