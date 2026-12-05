// Browser side of an upload: compress, get a signature, send straight to ImageKit.
import { createUploadToken, type UploadTarget } from "@/app/admin/actions";
import {
  BANNER_IMAGE_EDGE,
  GALLERY_IMAGE_EDGE,
  IMAGE_QUALITY,
  IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_INPUT_BYTES,
  MAX_VIDEO_BYTES,
  VIDEO_TYPES,
} from "@/lib/admin/limits";

// Re-drawing an animated PNG or WebP would keep only its first frame.
async function isAnimated(file: File) {
  if (file.type === "image/jpeg") return false;
  const head = new TextDecoder("latin1").decode(await file.slice(0, 65536).arrayBuffer());
  return file.type === "image/webp" ? head.includes("ANIM") : head.includes("acTL");
}

function draw(source: CanvasImageSource, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  context.imageSmoothingQuality = "high";
  context.drawImage(source, 0, 0, width, height);
  return canvas;
}

const toBlob = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, IMAGE_QUALITY));

/**
 * Visually lossless compression: scaled down only if larger than `maxEdge`, then
 * WebP quality 90. Returns the original if it can't (or needn't) be improved.
 */
export async function compressImage(file: File, maxEdge: number): Promise<File> {
  let bitmap: ImageBitmap | undefined;
  try {
    if (await isAnimated(file)) return file;
    // Applies the camera's rotation, so phone photos don't come out sideways.
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });

    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    // Large reductions are done in halving steps, which keeps edges sharp.
    let source: CanvasImageSource = bitmap;
    let w = bitmap.width;
    let h = bitmap.height;
    while (w / 2 >= width && h / 2 >= height) {
      w = Math.round(w / 2);
      h = Math.round(h / 2);
      source = draw(source, w, h);
    }
    const canvas = draw(source, width, height);

    let blob = await toBlob(canvas, "image/webp");
    if (blob?.type !== "image/webp") {
      // This browser can't write WebP. JPEG is only safe for JPEG input (no transparency).
      if (file.type !== "image/jpeg") return file;
      blob = await toBlob(canvas, "image/jpeg");
    }
    // Not worth re-encoding for a saving under 10%.
    if (!blob || blob.size >= file.size * 0.9) return file;

    return new File([blob], `${file.name.replace(/\.[^.]*$/, "")}.${IMAGE_TYPES[blob.type]}`, { type: blob.type });
  } catch {
    return file;
  } finally {
    bitmap?.close();
  }
}

export type Uploaded = { fileId: string; originalBytes: number; storedBytes: number };

// Give up when nothing has moved for this long, so an upload can't hang forever.
const STALL_MS = 90_000;

/** POSTs the form to ImageKit. XMLHttpRequest, because fetch can't report upload progress. */
function send(form: FormData, onPercent?: (percent: number) => void) {
  return new Promise<{ ok: boolean; json: { fileId?: string; message?: string } }>((resolve, reject) => {
    const request = new XMLHttpRequest();
    let timer: ReturnType<typeof setTimeout>;
    const watch = () => {
      clearTimeout(timer);
      timer = setTimeout(() => request.abort(), STALL_MS);
    };
    const fail = (reason: string) => () => {
      clearTimeout(timer);
      reject(new Error(reason));
    };

    request.upload.onprogress = (e) => {
      watch();
      if (e.lengthComputable) onPercent?.(Math.round((e.loaded / e.total) * 100));
    };
    request.upload.onload = watch;
    request.onload = () => {
      clearTimeout(timer);
      let json = {};
      try {
        json = JSON.parse(request.responseText);
      } catch {}
      resolve({ ok: request.status >= 200 && request.status < 300, json });
    };
    request.onerror = fail("could not reach the upload server");
    request.onabort = fail("upload stopped responding");

    request.open("POST", "https://upload.imagekit.io/api/v2/files/upload");
    watch();
    request.send(form);
  });
}

export async function uploadFile(file: File, target: UploadTarget, onPercent?: (percent: number) => void): Promise<Uploaded> {
  const isImage = file.type in IMAGE_TYPES;
  if (!isImage && !(file.type in VIDEO_TYPES)) {
    throw new Error(`${file.name}: only JPG, PNG, WebP, MP4 or WebM files are allowed.`);
  }

  if (isImage && file.size > MAX_IMAGE_INPUT_BYTES) {
    throw new Error(`${file.name}: larger than ${MAX_IMAGE_INPUT_BYTES / 1024 / 1024} MB.`);
  }
  const maxEdge = target.type === "album" ? GALLERY_IMAGE_EDGE : BANNER_IMAGE_EDGE;
  const prepared = isImage ? await compressImage(file, maxEdge) : file;
  const limit = isImage ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
  if (prepared.size > limit) {
    throw new Error(`${file.name}: larger than ${limit / 1024 / 1024} MB.`);
  }

  const signed = await createUploadToken(target, prepared.name, prepared.type);
  if ("error" in signed) throw new Error(signed.error);

  const form = new FormData();
  form.append("file", prepared, signed.params.fileName);
  form.append("token", signed.token);
  for (const [key, value] of Object.entries(signed.params)) form.append(key, value);

  const { ok, json } = await send(form, onPercent).catch((err: Error) => {
    throw new Error(`${file.name}: ${err.message}`);
  });
  if (!ok || !json.fileId) throw new Error(`${file.name}: ${json.message ?? "upload failed"}`);

  return { fileId: json.fileId, originalBytes: file.size, storedBytes: prepared.size };
}
