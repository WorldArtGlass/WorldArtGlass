// Server-only ImageKit calls. The private key never leaves the server.
import "server-only";
import { createHmac, randomUUID } from "node:crypto";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_VIDEO_BYTES, VIDEO_TYPES } from "@/lib/admin/limits";

export const MEDIA_ROOT = "/worldartglass";

function privateKey() {
  const key = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!key) throw new Error("ImageKit is not configured");
  return key;
}

const authHeader = () => ({ Authorization: "Basic " + Buffer.from(`${privateKey()}:`).toString("base64") });
const base64url = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");

/**
 * Signs one V2 client upload. ImageKit rejects the request if the browser
 * changes any parameter, and enforces the size/type checks itself.
 */
export function signUpload(folder: string, originalName: string, mime: string) {
  const publicKey = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;
  if (!publicKey) throw new Error("ImageKit is not configured");

  const isImage = mime in IMAGE_TYPES;
  const extension = isImage ? IMAGE_TYPES[mime] : VIDEO_TYPES[mime];
  if (!extension) throw new Error("Only JPG, PNG, WebP images and MP4, WebM videos are allowed.");

  const baseName =
    originalName
      .replace(/\.[^.]*$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "upload";

  const allowed = Object.keys(isImage ? IMAGE_TYPES : VIDEO_TYPES);
  const params = {
    fileName: `${baseName}.${extension}`,
    folder: `${MEDIA_ROOT}${folder}`,
    useUniqueFileName: "true",
    checks: `"file.size" <= "${isImage ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES}" AND "file.mime" IN ${JSON.stringify(allowed)}`,
  };

  const now = Math.floor(Date.now() / 1000);
  const header = base64url({ alg: "HS256", typ: "JWT", kid: publicKey });
  const payload = base64url({ ...params, iat: now, exp: now + 15 * 60, jti: randomUUID() });
  const signature = createHmac("sha256", privateKey()).update(`${header}.${payload}`).digest("base64url");

  return { token: `${header}.${payload}.${signature}`, params };
}

/** Looks a file up at ImageKit so nothing the browser says about it is trusted. */
export async function getUploadedFile(fileId: string) {
  if (!/^[a-zA-Z0-9_-]{8,64}$/.test(fileId)) throw new Error("Invalid file id");
  const res = await fetch(`https://api.imagekit.io/v1/files/${fileId}/details`, {
    headers: authHeader(),
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Uploaded file could not be verified");
  const file = (await res.json()) as { filePath: string; url: string; fileType: string; mime?: string };
  if (!file.filePath.startsWith(`${MEDIA_ROOT}/`)) throw new Error("File is outside the website folder");

  const url = new URL(file.url);
  url.search = "";
  return {
    url: url.toString(),
    filePath: file.filePath,
    type: file.fileType === "image" ? ("image" as const) : ("video" as const),
  };
}

export async function deleteImageKitFile(fileId: string) {
  const res = await fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(fileId)}`, {
    method: "DELETE",
    headers: authHeader(),
    cache: "no-store",
  });
  if (!res.ok && res.status !== 404) console.error("[imagekit] delete failed", fileId, res.status);
}
