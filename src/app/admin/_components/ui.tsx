"use client";

import React, { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, UploadCloud, X } from "lucide-react";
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

type OnUploaded = (file: Uploaded) => Promise<{ error?: string }>;

/** Uploads the files one by one; failures are collected instead of thrown. */
export async function uploadAll(files: File[], target: UploadTarget, onUploaded: OnUploaded, onProgress: (status: string) => void) {
  const failures: string[] = [];
  let before = 0;
  let after = 0;

  for (const [i, file] of files.entries()) {
    onProgress(`Uploading ${i + 1} of ${files.length}: ${file.name}`);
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
  return { failures, summary: done ? `${done} uploaded. Size ${mb(before)} MB → ${mb(after)} MB.` : "" };
}

type DropZoneProps = { accept: string; multiple?: boolean; label: string; disabled?: boolean; onFiles: (files: File[]) => void };

function DropZone({ accept, multiple, label, disabled, onFiles }: DropZoneProps) {
  return (
    <label
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (disabled) return;
        const files = Array.from(e.dataTransfer.files);
        onFiles(multiple ? files : files.slice(0, 1));
      }}
      className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#D4AF37]/60 bg-amber-50/40 p-5 text-center text-sm font-semibold text-[#0B1B2B] transition ${
        disabled ? "opacity-60" : "cursor-pointer hover:border-[#D4AF37] hover:bg-amber-50"
      }`}
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#0B1B2B] text-[#D4AF37]">
        <UploadCloud className="h-5 w-5" />
      </span>
      {label}
      <input
        type="file"
        className="sr-only"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          // Lets the same file be chosen again.
          e.target.value = "";
          onFiles(files);
        }}
      />
    </label>
  );
}

type FilePickerProps = Omit<DropZoneProps, "onFiles"> & { files: File[]; onChange: (files: File[]) => void };

/** Holds chosen files without uploading them; the surrounding form uploads on submit. */
export function FilePicker({ files, onChange, ...zone }: FilePickerProps) {
  const [error, setError] = useState("");

  const pick = (picked: File[]) => {
    const allowed = picked.filter((file) => zone.accept.split(",").includes(file.type));
    setError(allowed.length < picked.length ? "Some files were skipped because that file type is not allowed." : "");
    if (allowed.length) onChange(zone.multiple ? [...files, ...allowed] : allowed.slice(0, 1));
  };

  return (
    <div className="w-full max-w-md space-y-2">
      <DropZone {...zone} onFiles={pick} />
      {files.length > 0 && (
        <ul className="max-h-40 space-y-1 overflow-y-auto">
          {files.map((file, i) => (
            <li key={`${file.name}-${i}`} className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-700">
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <span className="shrink-0 text-slate-500">{mb(file.size)} MB</span>
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                className="shrink-0 cursor-pointer text-rose-600 disabled:opacity-50"
                disabled={zone.disabled}
                onClick={() => onChange(files.filter((_, other) => other !== i))}
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <ErrorText message={error} />
    </div>
  );
}

type UploadBoxProps = {
  target: UploadTarget;
  accept: string;
  multiple?: boolean;
  label: string;
  /** Saves the uploaded file; return an error message to report it. */
  onUploaded: OnUploaded;
};

/** Uploads as soon as files are chosen. */
export function UploadBox({ target, accept, multiple, label, onUploaded }: UploadBoxProps) {
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handle = async (files: File[]) => {
    if (!files.length || busy) return;
    setBusy(true);
    setError("");
    const { failures, summary } = await uploadAll(files, target, onUploaded, setStatus);
    setStatus(summary);
    setError(failures.join("\n"));
    setBusy(false);
  };

  return (
    <div className="w-full max-w-md space-y-2">
      <DropZone accept={accept} multiple={multiple} disabled={busy} label={busy ? "Please keep this page open..." : label} onFiles={handle} />
      {status && <p className="text-xs text-slate-500">{status}</p>}
      <ErrorText message={error} />
    </div>
  );
}
