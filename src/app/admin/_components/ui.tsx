"use client";

import React, { useRef, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, UploadCloud } from "lucide-react";
import { uploadFile, type Uploaded } from "@/lib/admin/upload-client";
import { iconBtn } from "./ui-classes";
import type { UploadTarget } from "@/app/admin/actions";

export * from "./ui-classes";

export function Label({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-slate-600 mb-1">{text}</span>
      {children}
    </label>
  );
}

export function ErrorText({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2 whitespace-pre-line">
      {message}
    </p>
  );
}

/** Runs a server action and tracks its pending state and error. */
export function useAction() {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  const run = (action: () => Promise<{ error?: string }>, onSuccess?: () => void) => {
    setError("");
    start(async () => {
      try {
        const result = await action();
        if (result.error) setError(result.error);
        else onSuccess?.();
      } catch {
        setError("Could not reach the server. Check your connection and try again.");
      }
    });
  };

  return { pending, error, run };
}

/** Returns the ids with the item at `index` moved by one step. */
export function moved(ids: string[], index: number, step: -1 | 1) {
  const next = [...ids];
  [next[index], next[index + step]] = [next[index + step], next[index]];
  return next;
}

export function MoveButtons(props: { index: number; total: number; disabled?: boolean; onMove: (step: -1 | 1) => void }) {
  const { index, total, disabled, onMove } = props;
  const style = iconBtn;
  return (
    <span className="inline-flex gap-1">
      <button type="button" aria-label="Move earlier" className={style} disabled={disabled || index === 0} onClick={() => onMove(-1)}>
        <ArrowUp className="w-4 h-4" />
      </button>
      <button type="button" aria-label="Move later" className={style} disabled={disabled || index === total - 1} onClick={() => onMove(1)}>
        <ArrowDown className="w-4 h-4" />
      </button>
    </span>
  );
}

const mb = (bytes: number) => (bytes / 1024 / 1024).toFixed(2);

type UploadBoxProps = {
  target: UploadTarget;
  accept: string;
  multiple?: boolean;
  label: string;
  /** Saves the uploaded file; return an error message to report it. */
  onUploaded: (file: Uploaded) => Promise<{ error?: string }>;
};

export function UploadBox({ target, accept, multiple, label, onUploaded }: UploadBoxProps) {
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  const handle = async (files: File[]) => {
    if (!files.length || busy) return;
    setBusy(true);
    setError("");
    const failures: string[] = [];
    let before = 0;
    let after = 0;

    for (const [i, file] of files.entries()) {
      setStatus(`Uploading ${i + 1} of ${files.length}: ${file.name}`);
      try {
        const uploaded = await uploadFile(file, target);
        const saved = await onUploaded(uploaded);
        if (saved.error) throw new Error(`${file.name}: ${saved.error}`);
        before += uploaded.originalBytes;
        after += uploaded.storedBytes;
      } catch (err) {
        failures.push(err instanceof Error ? err.message : `${file.name}: upload failed`);
      }
    }

    const done = files.length - failures.length;
    setStatus(done ? `${done} uploaded. Size ${mb(before)} MB → ${mb(after)} MB.` : "");
    setError(failures.join("\n"));
    setBusy(false);
    if (ref.current) ref.current.value = "";
  };

  return (
    <div className="w-full max-w-md space-y-2">
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const files = Array.from(e.dataTransfer.files);
          handle(multiple ? files : files.slice(0, 1));
        }}
        className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#D4AF37]/60 bg-amber-50/40 p-5 text-center text-sm font-semibold text-[#0B1B2B] transition ${
          busy ? "opacity-60" : "cursor-pointer hover:border-[#D4AF37] hover:bg-amber-50"
        }`}
      >
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#0B1B2B] text-[#D4AF37]">
          <UploadCloud className="h-5 w-5" />
        </span>
        {busy ? "Please keep this page open..." : label}
        <input
          ref={ref}
          type="file"
          className="sr-only"
          accept={accept}
          multiple={multiple}
          disabled={busy}
          onChange={(e) => handle(Array.from(e.target.files ?? []))}
        />
      </label>
      {status && <p className="text-xs text-slate-500">{status}</p>}
      <ErrorText message={error} />
    </div>
  );
}
