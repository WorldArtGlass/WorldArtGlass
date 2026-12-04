"use client";

import React, { useState } from "react";
import { CheckCircle2, Contact, Plus, Trash2 } from "lucide-react";
import { saveSettings } from "@/app/admin/actions";
import type { SiteSettings, SocialLink } from "@/data/siteSettings";
import { PageBanner } from "./decor";
import { card, ErrorText, iconBtn, input, Label, moved, MoveButtons, primary, secondary, useAction } from "./ui";

type TextKey = Exclude<keyof SiteSettings, "socials">;
type TextField = { name: TextKey; label: string; type?: "tel" | "email" | "url"; required?: boolean; hint?: string; wide?: boolean; max: number };

const sections: { title: string; fields: TextField[] }[] = [
  {
    title: "Phone & email",
    fields: [
      { name: "phone", label: "Main phone", type: "tel", required: true, max: 20 },
      { name: "phone2", label: "Second phone (optional)", type: "tel", max: 20 },
      { name: "whatsapp", label: "WhatsApp number", type: "tel", required: true, max: 20, hint: "Every WhatsApp button on the website opens this number." },
      { name: "email", label: "Contact email", type: "email", required: true, max: 200 },
    ],
  },
  {
    title: "Address, hours & GST",
    fields: [
      { name: "street", label: "Street address", required: true, max: 200, wide: true },
      { name: "city", label: "City", required: true, max: 80 },
      { name: "pincode", label: "PIN code", required: true, max: 12 },
      { name: "state", label: "State", required: true, max: 80 },
      { name: "gstin", label: "GSTIN", required: true, max: 20 },
      { name: "hours", label: "Working hours", required: true, max: 120 },
      { name: "hoursNote", label: "Sunday / holiday note (optional)", max: 120 },
      { name: "hoursSeo", label: "Hours for Google (optional)", max: 80, wide: true, hint: "Keep this in step with the working hours. Format: Mo-Sa 09:30-20:30" },
    ],
  },
  {
    title: "Google Maps & reviews",
    fields: [
      { name: "mapLink", label: "Google Maps link", type: "url", required: true, max: 500, wide: true },
      { name: "mapEmbed", label: "Map shown on the website", required: true, max: 2000, wide: true, hint: 'In Google Maps: Share, then "Embed a map", then copy and paste the code here.' },
      { name: "reviewsUrl", label: "Google reviews link (optional)", type: "url", max: 500, wide: true },
    ],
  },
];

export default function SettingsEditor({ initial }: { initial: SiteSettings }) {
  const { pending, error, run } = useAction();
  const [values, setValues] = useState(initial);
  // Ids keep each social row's inputs with it when rows are moved or removed.
  const [socials, setSocials] = useState(() => initial.socials.map((link, id) => ({ ...link, id })));
  const [nextId, setNextId] = useState(initial.socials.length);
  const [saved, setSaved] = useState(false);

  const set = (name: TextKey, value: string) => {
    setSaved(false);
    setValues((current) => ({ ...current, [name]: value }));
  };
  const changeSocials = (next: typeof socials) => {
    setSaved(false);
    setSocials(next);
  };
  const edit = (id: number, patch: Partial<SocialLink>) => changeSocials(socials.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  const ids = socials.map((row) => String(row.id));

  return (
    <>
      <PageBanner icon={Contact} title="Contact &" gold="Social" text="Used everywhere on the website. Change once, updates all pages." />

      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          setSaved(false);
          run(
            () => saveSettings({ ...values, socials: socials.map(({ label, href }) => ({ label, href })) }),
            () => setSaved(true),
          );
        }}
      >
        {sections.map((section) => (
          <section key={section.title} className={card}>
            <h2 className="mb-3 text-lg font-extrabold text-[#0B1B2B]">{section.title}</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {section.fields.map((field) => (
                <div key={field.name} className={field.wide ? "sm:col-span-2" : ""}>
                  <Label text={field.label}>
                    <input
                      className={input}
                      // A pasted <iframe> code is not a URL, so the embed field stays plain text.
                      type={field.type ?? "text"}
                      required={field.required}
                      maxLength={field.max}
                      value={values[field.name]}
                      onChange={(e) => set(field.name, e.target.value)}
                    />
                  </Label>
                  {field.hint && <p className="mt-1 text-xs text-slate-500">{field.hint}</p>}
                </div>
              ))}
            </div>
          </section>
        ))}

        <section className={card}>
          <h2 className="text-lg font-extrabold text-[#0B1B2B]">Social media links</h2>
          <p className="mb-3 text-xs text-slate-500">Shown in the footer in this order. Links must start with https://</p>
          <ul className="space-y-3">
            {socials.map((row, index) => (
              <li key={row.id} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  className={`${input} sm:!w-48`}
                  placeholder="Name, e.g. Instagram"
                  aria-label="Link name"
                  maxLength={40}
                  value={row.label}
                  onChange={(e) => edit(row.id, { label: e.target.value })}
                />
                <input
                  className={`${input} min-w-0 flex-1`}
                  type="url"
                  placeholder="https://"
                  aria-label={`Link address for ${row.label || "new link"}`}
                  maxLength={500}
                  value={row.href}
                  onChange={(e) => edit(row.id, { href: e.target.value })}
                />
                <span className="flex justify-end gap-1.5">
                  <MoveButtons
                    index={index}
                    total={socials.length}
                    onMove={(step) => changeSocials(moved(ids, index, step).map((id) => socials.find((s) => String(s.id) === id)!))}
                  />
                  <button
                    type="button"
                    className={`${iconBtn} !text-rose-600`}
                    aria-label={`Remove ${row.label || "link"}`}
                    title="Remove"
                    onClick={() => changeSocials(socials.filter((s) => s.id !== row.id))}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={`${secondary} mt-3`}
            disabled={socials.length >= 20}
            onClick={() => {
              changeSocials([...socials, { id: nextId, label: "", href: "" }]);
              setNextId(nextId + 1);
            }}
          >
            <Plus className="h-4 w-4" /> Add link
          </button>
        </section>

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
            {pending ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </>
  );
}
