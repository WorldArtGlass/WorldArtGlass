"use client";

import React, { useState } from "react";
import { Check, Trash2 } from "lucide-react";
import { deleteCategory, reorder, saveCategory } from "@/app/admin/actions";
import { ErrorText, iconBtn, input, moved, MoveButtons, primary, table, tableWrap, td, th, thead, tr, useAction } from "./ui";

type Category = { key: string; label: string; count: number };
type Props = { kind: "album" | "video"; heading: string; categories: Category[] };

function Row({ kind, category, index, ids }: { kind: Props["kind"]; category: Category; index: number; ids: string[] }) {
  const { pending, error, run } = useAction();
  const [label, setLabel] = useState(category.label);
  const rename = () => run(() => saveCategory(kind, category.key, label));
  const changed = label.trim() !== "" && label !== category.label;

  return (
    <tr className={tr}>
      <td className={td}>
        <input
          className={`${input} min-w-36`}
          value={label}
          maxLength={60}
          aria-label="Category name"
          onChange={(e) => setLabel(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && changed && rename()}
        />
        <ErrorText message={error} />
      </td>
      <td className={`${td} text-slate-600 max-sm:hidden`}>{category.count}</td>
      <td className={`${td} whitespace-nowrap`}>
        <MoveButtons index={index} total={ids.length} disabled={pending} onMove={(step) => run(() => reorder("gallery_categories", moved(ids, index, step)))} />
      </td>
      <td className={td}>
        <span className="flex justify-end gap-1.5">
          <button type="button" className={iconBtn} aria-label={`Save name of ${category.label}`} title="Save name" disabled={pending || !changed} onClick={rename}>
            <Check className="h-4 w-4" />
          </button>
          <button
            type="button"
            className={`${iconBtn} !text-rose-600`}
            aria-label={`Delete ${category.label}`}
            title={category.count ? "Move or delete its items first" : "Delete"}
            disabled={pending || category.count > 0}
            onClick={() => {
              if (confirm(`Delete category "${category.label}"?`)) run(() => deleteCategory(kind, category.key));
            }}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </span>
      </td>
    </tr>
  );
}

export default function CategoriesManager({ kind, heading, categories }: Props) {
  const { pending, error, run } = useAction();
  const [label, setLabel] = useState("");
  const ids = categories.map((c) => `${kind}:${c.key}`);

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-extrabold text-[#0B1B2B]">{heading}</h2>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => saveCategory(kind, null, label), () => setLabel(""));
        }}
      >
        <input className={input} value={label} required maxLength={60} placeholder="New category name" aria-label="New category name" onChange={(e) => setLabel(e.target.value)} />
        <button className={primary} disabled={pending}>
          Add
        </button>
      </form>
      <ErrorText message={error} />
      <div className={tableWrap}>
        <table className={table}>
          <thead className={thead}>
            <tr>
              <th scope="col" className={th}>Name</th>
              <th scope="col" className={`${th} max-sm:hidden`}>{kind === "album" ? "Albums" : "Videos"}</th>
              <th scope="col" className={th}>Order</th>
              <th scope="col" className={`${th} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category, index) => (
              <Row key={category.key} kind={kind} category={category} index={index} ids={ids} />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
