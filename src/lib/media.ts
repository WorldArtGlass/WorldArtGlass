// ImageKit delivery URLs. Local (/images/...) paths pass through unchanged.
const ENDPOINT = (process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT ?? "").replace(/\/+$/, "");

export function isImageKitUrl(url: string) {
  return ENDPOINT !== "" && url.startsWith(`${ENDPOINT}/`);
}

function withTransform(url: string, tr: string) {
  if (!isImageKitUrl(url)) return url;
  const parsed = new URL(url);
  parsed.searchParams.set("tr", tr);
  return parsed.toString();
}

/** Resized for display (never upscaled). ImageKit picks the best format. */
export function imageUrl(url: string, width: number) {
  return withTransform(url, `w-${width},c-at_max`);
}

/** The stored file as-is, so no video processing units are used. */
export function videoUrl(url: string) {
  return withTransform(url, "orig-true");
}
