"use client";

import React, { useState } from "react";
import { CheckCircle2, LayoutTemplate, Plus, Trash2 } from "lucide-react";
import { confirmHomeVideo, saveHighlights } from "@/app/admin/actions";
import { CLIENT_COLORS, type Highlights } from "@/data/highlights";
import { VIDEO_TYPES } from "@/lib/admin/limits";
import { videoUrl } from "@/lib/media";
import { PageBanner } from "./decor";
import { card, ErrorText, iconBtn, input, Label, moved, MoveButtons, primary, secondary, UploadBox, useAction } from "./ui";

type ListKey = "testimonials" | "faqs" | "rates" | "clients" | "videos";
type NumberKey = "years" | "projects" | "rating" | "reviews";
/** A row being edited. `_key` keeps inputs with their row; the server drops it. */
type Row = { _key: number } & Record<string, string | number | null>;
type Column = { name: string; label: string; type?: "textarea" | "number"; max?: number; wide?: boolean; options?: [string, string][] };
type Props = { initial: Highlights; videos: { title: string; url: string }[]; projects: { slug: string; title: string }[] };

const numbers: { name: NumberKey; label: string; hint: string }[] = [
  { name: "years", label: "Years of experience", hint: 'Shown as "19+ Years" across the website.' },
  { name: "projects", label: "Completed installations", hint: "Why Us page, e.g. 1,500+" },
  { name: "rating", label: "Google rating", hint: "e.g. 4.9. Also sent to Google as your rating, so keep it true." },
  { name: "reviews", label: "Number of Google reviews", hint: "Digits only, e.g. 188." },
];

const tabs: { key: "numbers" | ListKey; label: string; note: string }[] = [
  { key: "numbers", label: "Numbers", note: "Figures quoted on the website." },
  { key: "testimonials", label: "Reviews", note: "Home shows the first 3; Why Us shows all of them." },
  { key: "faqs", label: "FAQs", note: "Why Us page. {years} and {address} are filled in automatically." },
  { key: "rates", label: "Cost estimator", note: "Rupees per sq.ft for the estimator on the home page. Remove all to hide it." },
  { key: "clients", label: "Client strip", note: "The client names below the home page banner." },
  { key: "videos", label: "Home videos", note: "Videos on the home page (best: 3)." },
];

const lists: Record<ListKey, { max: number; add: string; blank: Record<string, string | number | null> }> = {
  testimonials: { max: 30, add: "Add review", blank: { name: "", company: "", location: "", service: "", rating: 5, review: "" } },
  faqs: { max: 30, add: "Add question", blank: { q: "", a: "" } },
  rates: { max: 12, add: "Add rate", blank: { name: "", rate: "", rate12: "" } },
  clients: { max: 12, add: "Add client", blank: { name: "", sub: "", badge: "", color: "grey", project: "" } },
  videos: { max: 6, add: "Add video", blank: { title: "", caption: "", url: "" } },
};

const listKeys = Object.keys(lists) as ListKey[];

export default function HighlightsEditor({ initial, videos, projects }: Props) {
  const { pending, error, run } = useAction();
  const [tab, setTab] = useState<(typeof tabs)[number]["key"]>("numbers");
  const [saved, setSaved] = useState(false);
  const [figures, setFigures] = useState<Record<NumberKey, string>>({
    years: initial.years,
    projects: initial.projects,
    rating: initial.rating,
    reviews: initial.reviews,
  });
  const [data, setData] = useState(
    () => Object.fromEntries(listKeys.map((key) => [key, initial[key].map((row, i) => ({ ...row, _key: i }))])) as unknown as Record<ListKey, Row[]>,
  );

  const change = (key: ListKey, update: (rows: Row[]) => Row[]) => {
    setSaved(false);
    setData((current) => ({ ...current, [key]: update(current[key]) }));
  };
  const edit = (key: ListKey, id: number, patch: Record<string, string>) =>
    change(key, (rows) => rows.map((row) => (row._key === id ? { ...row, ...patch } : row)));

  const columns: Record<ListKey, Column[]> = {
    testimonials: [
      { name: "name", label: "Name", max: 80 },
      { name: "company", label: "Company", max: 120 },
      { name: "location", label: "Location", max: 120 },
      { name: "service", label: "Service", max: 120 },
      { name: "rating", label: "Stars", options: [["5", "5 stars"], ["4", "4 stars"], ["3", "3 stars"], ["2", "2 stars"], ["1", "1 star"]] },
      { name: "review", label: "What they said", type: "textarea", max: 800, wide: true },
    ],
    faqs: [
      { name: "q", label: "Question", max: 200, wide: true },
      { name: "a", label: "Answer", type: "textarea", max: 1500, wide: true },
    ],
    rates: [
      { name: "name", label: "Name in the dropdown", max: 60, wide: true },
      { name: "rate", label: "Rate per sq.ft (₹)", type: "number" },
      { name: "rate12", label: "12mm Toughened rate (optional)", type: "number" },
    ],
    clients: [
      { name: "name", label: "Client name", max: 60 },
      { name: "sub", label: "Second line", max: 80 },
      { name: "badge", label: "Badge letters (max 3)", max: 3 },
      { name: "color", label: "Badge colour", options: Object.entries(CLIENT_COLORS).map(([value, c]) => [value, c.label]) },
      { name: "project", label: "Opens this project", wide: true, options: [["", "No link"], ...projects.map((p): [string, string] => [p.slug, p.title])] },
    ],
    videos: [
      { name: "title", label: "Title", max: 120 },
      { name: "caption", label: "Caption", max: 160 },
    ],
  };

  const field = (key: ListKey, row: Row, column: Column) => {
    const props = {
      className: input,
      value: String(row[column.name] ?? ""),
      maxLength: column.max,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => edit(key, row._key, { [column.name]: e.target.value }),
    };
    if (column.options) {
      return (
        <select {...props}>
          {column.options.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      );
    }
    if (column.type === "textarea") return <textarea {...props} rows={3} />;
    return <input {...props} type={column.type ?? "text"} min={column.type === "number" ? 1 : undefined} />;
  };

  const videoPicker = (row: Row) => {
    const url = String(row.url ?? "");
    const inLibrary = videos.some((video) => video.url === url);
    return (
      <div className="space-y-2 sm:col-span-2">
        <Label text="Video">
          <select className={input} value={url} onChange={(e) => edit("videos", row._key, { url: e.target.value })}>
            <option value="">Choose from Site Videos...</option>
            {url && !inLibrary && <option value={url}>Current file: {url.split("/").pop()?.split("?")[0]}</option>}
            {videos.map((video) => (
              <option key={video.url} value={video.url}>
                {video.title}
              </option>
            ))}
          </select>
        </Label>
        <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
          {url ? (
            <video key={url} src={videoUrl(url)} controls preload="metadata" className="aspect-video w-full rounded-xl bg-black object-contain" />
          ) : (
            <p className="grid aspect-video place-items-center rounded-xl bg-slate-100 text-xs text-slate-500">No video chosen</p>
          )}
          <UploadBox
            target={{ type: "videos" }}
            accept={Object.keys(VIDEO_TYPES).join(",")}
            label="Or upload a new video"
            onUploaded={async (file) => {
              const result = await confirmHomeVideo(file.fileId);
              if ("url" in result) edit("videos", row._key, { url: result.url });
              return result;
            }}
          />
        </div>
      </div>
    );
  };

  const active = tabs.find((t) => t.key === tab)!;

  return (
    <>
      <PageBanner icon={LayoutTemplate} title="Home &" gold="Why Us" text="Reviews, FAQs, rates, figures, clients and home page videos." />

      <div role="group" aria-label="Sections" className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={tab === key}
            onClick={() => setTab(key)}
            className={`shrink-0 cursor-pointer rounded-lg px-3.5 py-2 text-sm font-bold transition ${
              tab === key ? "bg-[#0B1B2B] text-[#D4AF37] shadow" : "text-slate-600 hover:text-[#0B1B2B]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="text-sm text-slate-600">{active.note}</p>

      <form
        className="space-y-4"
        // The server validates every tab, including the ones not on screen.
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setSaved(false);
          run(
            () => saveHighlights({ ...figures, ...data }),
            () => setSaved(true),
          );
        }}
      >
        {tab === "numbers" ? (
          <div className={`${card} grid grid-cols-1 gap-4 sm:grid-cols-2`}>
            {numbers.map(({ name, label, hint }) => (
              <div key={name}>
                <Label text={label}>
                  <input
                    className={input}
                    maxLength={12}
                    value={figures[name]}
                    onChange={(e) => {
                      setSaved(false);
                      setFigures({ ...figures, [name]: e.target.value });
                    }}
                  />
                </Label>
                <p className="mt-1 text-xs text-slate-500">{hint}</p>
              </div>
            ))}
          </div>
        ) : (
          <>
            {data[tab].map((row, index) => {
              const ids = data[tab].map((r) => String(r._key));
              return (
                <section key={`${tab}-${row._key}`} className={card}>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h2 className="font-extrabold text-[#0B1B2B]">#{index + 1}</h2>
                    <span className="flex gap-1.5">
                      <MoveButtons
                        index={index}
                        total={ids.length}
                        onMove={(step) => change(tab, (rows) => moved(ids, index, step).map((id) => rows.find((r) => String(r._key) === id)!))}
                      />
                      <button
                        type="button"
                        className={`${iconBtn} !text-rose-600`}
                        aria-label={`Remove item ${index + 1}`}
                        title="Remove"
                        onClick={() => change(tab, (rows) => rows.filter((r) => r._key !== row._key))}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {columns[tab].map((column) => (
                      <div key={column.name} className={column.wide ? "sm:col-span-2" : ""}>
                        <Label text={column.label}>{field(tab, row, column)}</Label>
                      </div>
                    ))}
                    {tab === "videos" && videoPicker(row)}
                  </div>
                </section>
              );
            })}
            <button
              type="button"
              className={secondary}
              disabled={data[tab].length >= lists[tab].max}
              onClick={() => change(tab, (rows) => [...rows, { ...lists[tab].blank, _key: Math.max(-1, ...rows.map((r) => r._key)) + 1 } as Row])}
            >
              <Plus className="h-4 w-4" /> {lists[tab].add}
            </button>
          </>
        )}

        <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur">
          <div className="mr-auto min-w-0">
            <ErrorText message={error} />
            {saved && (
              <p role="status" className="flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Saved. The website is updated.
              </p>
            )}
          </div>
          <button className={primary} disabled={pending}>
            {pending ? "Saving..." : "Save all changes"}
          </button>
        </div>
      </form>
    </>
  );
}
