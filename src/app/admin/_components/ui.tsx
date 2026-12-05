"use client";

import React, { useCallback, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Check, UploadCloud, X } from "lucide-react";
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

type ModalProps = { title: string; locked?: boolean; onClose: () => void; children: React.ReactNode };

/** Popup over the page. While `locked` it cannot be closed. */
export function Modal({ title, locked, onClose, children }: ModalProps) {
  const open = useCallback((dialog: HTMLDialogElement | null) => {
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={open}
      aria-label={title}
      onCancel={(e) => locked && e.preventDefault()}
      // A second Escape press closes a dialog even when cancel was prevented.
      onClose={(e) => (locked ? e.currentTarget.showModal() : onClose())}
      className="m-auto max-h-[90dvh] w-[min(48rem,calc(100%-1.5rem))] overflow-y-auto overscroll-contain rounded-2xl bg-white p-4 text-slate-900 shadow-2xl backdrop:bg-[#0B1B2B]/70 sm:p-5"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-[#0B1B2B]">{title}</h2>
        <button type="button" aria-label="Close" className={iconBtn} disabled={locked} onClick={onClose}>
          <X className="h-4 w-4" />
        </button>
      </div>
      {children}
    </dialog>
  );
}

const mb = (bytes: number) => (bytes / 1024 / 1024).toFixed(2);

type OnUploaded = (file: Uploaded) => Promise<{ error?: string }>;

export type UploadState = { status: "uploading" | "done" | "failed"; percent: number };

/** Uploads the files one by one; failures are collected instead of thrown. */
export async function uploadAll(
  files: File[],
  target: UploadTarget,
  onUploaded: OnUploaded,
  onProgress: (status: string) => void,
  onFile?: (index: number, state: UploadState) => void,
) {
  const failures: string[] = [];
  let before = 0;
  let after = 0;

  for (const [i, file] of files.entries()) {
    onProgress(`Uploading ${i + 1} of ${files.length}: ${file.name}`);
    onFile?.(i, { status: "uploading", percent: 0 });
    try {
      const uploaded = await uploadFile(file, target, (percent) => onFile?.(i, { status: "uploading", percent }));
      const saved = await onUploaded(uploaded);
      if (saved.error) throw new Error(`${file.name}: ${saved.error}`);
      before += uploaded.originalBytes;
      after += uploaded.storedBytes;
      onFile?.(i, { status: "done", percent: 100 });
    } catch (err) {
      failures.push(err instanceof Error ? err.message : `${file.name}: upload failed`);
      onFile?.(i, { status: "failed", percent: 100 });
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

type FilePickerProps = Omit<DropZoneProps, "onFiles"> & {
  files: File[];
  onChange: (files: File[]) => void;
  /** Upload state of each file, by position. */
  states?: (UploadState | undefined)[];
  /** Fill the width of the parent. */
  wide?: boolean;
};

/** Local preview of a chosen file; nothing is uploaded to show it. */
function Preview({ file }: { file: File }) {
  const show = useCallback(
    (element: HTMLImageElement | HTMLVideoElement | null) => {
      if (!element) return;
      const url = URL.createObjectURL(file);
      element.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [file],
  );
  const style = "h-full w-full object-cover";
  if (file.type.startsWith("video/")) return <video ref={show} muted playsInline preload="metadata" className={style} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={show} alt="" className={style} />;
}

/** Holds chosen files without uploading them; the surrounding form uploads on submit. */
export function FilePicker({ files, onChange, states, wide, ...zone }: FilePickerProps) {
  const [error, setError] = useState("");

  const pick = (picked: File[]) => {
    const allowed = picked.filter((file) => zone.accept.split(",").includes(file.type));
    setError(allowed.length < picked.length ? "Some files were skipped because that file type is not allowed." : "");
    if (allowed.length) onChange(zone.multiple ? [...files, ...allowed] : allowed.slice(0, 1));
  };

  return (
    <div className={`w-full space-y-3 ${wide ? "" : "max-w-md"}`}>
      <DropZone {...zone} onFiles={pick} />
      {files.length > 0 && (
        <ul className="grid max-h-72 grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-3 overflow-y-auto">
          {files.map((file, i) => {
            const state = states?.[i];
            return (
              <li key={`${file.name}-${file.lastModified}-${i}`} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="relative aspect-[4/3] bg-slate-100">
                  <Preview file={file} />
                  {state?.status === "uploading" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0B1B2B]/70 px-3 text-xs font-bold text-white">
                      {state.percent < 100 ? `${state.percent}%` : "Saving..."}
                      <progress className="h-1.5 w-full accent-[#D4AF37]" max={100} value={state.percent} aria-label={`Uploading ${file.name}`} />
                    </div>
                  )}
                  {(state?.status === "done" || state?.status === "failed") && (
                    <span
                      className={`absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full text-white shadow ${state.status === "done" ? "bg-emerald-500" : "bg-rose-600"}`}
                    >
                      {state.status === "done" ? <Check className="h-4 w-4" aria-label="Uploaded" /> : <X className="h-4 w-4" aria-label="Failed" />}
                    </span>
                  )}
                  {!zone.disabled && (
                    <button
                      type="button"
                      aria-label={`Remove ${file.name}`}
                      className="absolute right-1.5 top-1.5 grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-white/95 text-rose-600 shadow hover:bg-rose-600 hover:text-white"
                      onClick={() => onChange(files.filter((_, other) => other !== i))}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <p className="truncate px-2 pt-1.5 text-xs font-semibold text-slate-700" title={file.name}>
                  {file.name}
                </p>
                <p className="px-2 pb-1.5 text-[11px] text-slate-500">{mb(file.size)} MB</p>
              </li>
            );
          })}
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
