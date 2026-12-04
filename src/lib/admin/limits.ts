// Upload rules shared by the browser and the server. Sizes fit ImageKit's free plan.
export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
export const VIDEO_TYPES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
};
/** What may be stored. */
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
/** What may be picked, before compression. */
export const MAX_IMAGE_INPUT_BYTES = 40 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

/** Longest side worth storing: gallery photos, and full-width page / project / service banners. */
export const GALLERY_IMAGE_EDGE = 2000;
export const BANNER_IMAGE_EDGE = 2560;
export const IMAGE_QUALITY = 0.9;
