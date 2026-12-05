"use server";

// Every export here is a public endpoint: each one calls requireAdmin() and
// validates its input. Writes also go through Row Level Security.
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { createSessionClient, isAdmin, requireAdmin } from "@/lib/admin/supabase";
import { deleteImageKitFile, getUploadedFile, MEDIA_ROOT, signUpload } from "@/lib/admin/imagekit";
import { ENQUIRY_STATUSES, isContentKind, sanitizeContent, type ContentKind } from "@/lib/admin/fields";
import { sanitizeSettings } from "@/lib/admin/settings";
import { sanitizeHighlights } from "@/lib/admin/highlights";
import { sanitizePage } from "@/lib/admin/pageText";
import { isPageKey, PAGES } from "@/lib/pageText";
import { DEFAULT_HIGHLIGHTS } from "@/data/highlights";
import { CONTENT_TAG } from "@/lib/content";
import { isImageKitUrl } from "@/lib/media";

type Db = Awaited<ReturnType<typeof requireAdmin>>["supabase"];
export type Result<T = object> = (T & { error?: undefined }) | { error: string };
export type UploadTarget = { type: "album"; id: string } | { type: "videos" } | { type: "content"; kind: ContentKind } | { type: "page" };

// ---------------------------------------------------------------- helpers

/** An error whose message is safe and useful to show in the dashboard. */
class UserError extends Error {}

async function run<T extends object = object>(task: (db: Db) => Promise<T | void>): Promise<Result<T>> {
  const { supabase } = await requireAdmin();
  try {
    return ((await task(supabase)) ?? {}) as T;
  } catch (err) {
    console.error("[admin]", err);
    return { error: err instanceof UserError ? err.message : "Something went wrong. Please try again." };
  }
}

function publish() {
  updateTag(CONTENT_TAG);
  revalidatePath("/", "layout");
}

function check<T>({ data, error }: { data: T; error: { message: string; code?: string } | null }): T {
  if (error) {
    if (error.code === "23505") throw new UserError("This already exists.");
    if (error.code === "23503") throw new UserError("This is still in use. Move or delete the items using it first.");
    throw new Error(error.message);
  }
  return data;
}

function str(value: unknown, label: string, max: number, required = true) {
  const result = typeof value === "string" ? value.trim() : "";
  if (required && !result) throw new UserError(`${label} is required.`);
  if (result.length > max) throw new UserError(`${label} is too long (max ${max} characters).`);
  return result;
}

function uuid(value: unknown) {
  if (typeof value !== "string" || !/^[0-9a-f-]{36}$/i.test(value)) throw new UserError("Invalid item.");
  return value;
}

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "item";

/** First free slug: title, title-2, title-3 ... */
function freeSlug(title: string, taken: string[]) {
  const base = slugify(title);
  let slug = base;
  for (let i = 2; taken.includes(slug); i++) slug = `${base}-${i}`;
  return slug;
}

/** Sort value that places a new row before (-1) or after (+1) the others. */
async function edgeOrder(db: Db, table: string, direction: 1 | -1, match: Record<string, string> = {}) {
  const row = check(
    await db
      .from(table)
      .select("sort_order")
      .match(match)
      .order("sort_order", { ascending: direction === -1 })
      .limit(1)
      .maybeSingle(),
  );
  return row ? row.sort_order + direction : 0;
}

// Pictures and videos the pages show until they are changed in the dashboard.
const BUILT_IN_MEDIA = JSON.stringify([PAGES, DEFAULT_HIGHLIGHTS]);

/** Removes files from ImageKit once nothing on the site references them. */
async function cleanupFiles(db: Db, files: { url: string; file_id: string | null }[]) {
  for (const file of files) {
    if (!file.file_id || BUILT_IN_MEDIA.includes(file.url)) continue;
    const inUse = check(await db.rpc("url_in_use", { p_url: file.url }));
    if (inUse === false) await deleteImageKitFile(file.file_id);
  }
}

/** Confirms a finished upload with ImageKit and that it landed in `folder`. */
async function verifiedUpload(fileId: string, folder: string) {
  const file = await getUploadedFile(fileId);
  if (!file.filePath.startsWith(`${MEDIA_ROOT}${folder}/`)) throw new UserError("File is in the wrong folder.");
  return file;
}

async function uploadFolder(db: Db, target: UploadTarget) {
  if (target?.type === "album") {
    const album = check(await db.from("gallery_projects").select("slug").eq("id", uuid(target.id)).single());
    return `/images/gallery/${album!.slug}`;
  }
  if (target?.type === "videos") return "/videos";
  if (target?.type === "page") return "/images/pages";
  if (target?.type === "content" && isContentKind(target.kind)) return `/images/${target.kind}s`;
  throw new UserError("Invalid upload target.");
}

// ---------------------------------------------------------------- session

export async function signIn(_: { error: string } | null, form: FormData): Promise<{ error: string }> {
  const email = String(form.get("email") ?? "").slice(0, 200);
  const password = String(form.get("password") ?? "").slice(0, 200);
  const supabase = await createSessionClient();

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: "Email or password is incorrect." };
  if (!(await isAdmin(supabase, data.user.id))) {
    await supabase.auth.signOut();
    return { error: "This account does not have dashboard access." };
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// ---------------------------------------------------------------- uploads

export async function createUploadToken(
  target: UploadTarget,
  fileName: string,
  mime: string,
): Promise<Result<ReturnType<typeof signUpload>>> {
  return run(async (db) => signUpload(await uploadFolder(db, target), str(fileName, "File name", 255), String(mime)));
}

/** Returns the URL of a project/service image or video after upload. */
export async function confirmContentUpload(kind: ContentKind, fileId: string): Promise<Result<{ url: string }>> {
  return run(async (db) => {
    const folder = await uploadFolder(db, { type: "content", kind });
    return { url: (await verifiedUpload(fileId, folder)).url };
  });
}

// ---------------------------------------------------------------- ordering

const ORDERABLE = ["gallery_projects", "gallery_media", "gallery_videos", "gallery_categories", "content_items"] as const;

export async function reorder(table: (typeof ORDERABLE)[number], ids: string[]) {
  return run(async (db) => {
    if (!ORDERABLE.includes(table) || !Array.isArray(ids) || ids.length > 1000) throw new UserError("Invalid order.");
    check(await db.rpc("reorder_rows", { p_table: table, p_ids: ids.map(String) }));
    publish();
  });
}

// ---------------------------------------------------------------- albums

type AlbumInput = { title: string; location: string; category: string; published: boolean };

function albumValues(input: AlbumInput) {
  return {
    title: str(input?.title, "Title", 160),
    location: str(input?.location, "Location", 160, false),
    category: str(input?.category, "Category", 60),
    published: input?.published !== false,
  };
}

export async function createAlbum(input: AlbumInput): Promise<Result<{ id: string }>> {
  return run(async (db) => {
    const values = albumValues(input);
    const existing = check(await db.from("gallery_projects").select("slug"))!;
    const row = check(
      await db
        .from("gallery_projects")
        .insert({
          ...values,
          slug: freeSlug(values.title, existing.map((r) => r.slug)),
          sort_order: await edgeOrder(db, "gallery_projects", -1),
        })
        .select("id")
        .single(),
    )!;
    publish();
    return { id: row.id as string };
  });
}

export async function updateAlbum(id: string, input: AlbumInput) {
  return run(async (db) => {
    check(await db.from("gallery_projects").update(albumValues(input)).eq("id", uuid(id)).select("id").single());
    publish();
  });
}

export async function deleteAlbum(id: string) {
  return run(async (db) => {
    const files = check(await db.from("gallery_media").select("url, file_id").eq("project_id", uuid(id)))!;
    check(await db.from("gallery_projects").delete().eq("id", id));
    await cleanupFiles(db, files);
    publish();
  });
}

export async function setAlbumCover(albumId: string, mediaId: string) {
  return run(async (db) => {
    const media = check(
      await db
        .from("gallery_media")
        .select("url, type")
        .eq("id", uuid(mediaId))
        .eq("project_id", uuid(albumId))
        .single(),
    )!;
    if (media.type !== "image") throw new UserError("Only a photo can be the cover.");
    check(await db.from("gallery_projects").update({ cover_url: media.url }).eq("id", albumId));
    publish();
  });
}

export async function addAlbumMedia(albumId: string, fileId: string) {
  return run(async (db) => {
    const folder = await uploadFolder(db, { type: "album", id: albumId });
    const file = await verifiedUpload(fileId, folder);
    check(
      await db.from("gallery_media").insert({
        project_id: albumId,
        type: file.type,
        url: file.url,
        file_id: fileId,
        sort_order: await edgeOrder(db, "gallery_media", 1, { project_id: albumId }),
      }),
    );
    if (file.type === "image") {
      check(await db.from("gallery_projects").update({ cover_url: file.url }).eq("id", albumId).is("cover_url", null));
    }
    publish();
  });
}

export async function deleteAlbumMedia(mediaId: string) {
  return run(async (db) => {
    const media = check(
      await db.from("gallery_media").delete().eq("id", uuid(mediaId)).select("project_id, url, file_id").single(),
    )!;
    // If the cover was removed, fall back to the first remaining photo.
    const next = check(
      await db
        .from("gallery_media")
        .select("url")
        .eq("project_id", media.project_id)
        .eq("type", "image")
        .order("sort_order")
        .limit(1)
        .maybeSingle(),
    );
    check(
      await db
        .from("gallery_projects")
        .update({ cover_url: next?.url ?? null })
        .eq("id", media.project_id)
        .eq("cover_url", media.url),
    );
    await cleanupFiles(db, [media]);
    publish();
  });
}

// ---------------------------------------------------------------- videos

type VideoInput = { title: string; location: string; category: string; published: boolean };

export async function addVideo(input: VideoInput, fileId: string) {
  return run(async (db) => {
    const file = await verifiedUpload(fileId, "/videos");
    if (file.type !== "video") throw new UserError("Please choose a video file.");
    check(
      await db.from("gallery_videos").insert({
        ...albumValues(input),
        url: file.url,
        file_id: fileId,
        sort_order: await edgeOrder(db, "gallery_videos", -1),
      }),
    );
    publish();
  });
}

export async function updateVideo(id: string, input: VideoInput) {
  return run(async (db) => {
    check(await db.from("gallery_videos").update(albumValues(input)).eq("id", uuid(id)).select("id").single());
    publish();
  });
}

export async function deleteVideo(id: string) {
  return run(async (db) => {
    const video = check(
      await db.from("gallery_videos").delete().eq("id", uuid(id)).select("url, file_id").single(),
    )!;
    await cleanupFiles(db, [video]);
    publish();
  });
}

// ---------------------------------------------------------------- categories

type CategoryKind = "album" | "video";

function categoryKind(value: unknown): CategoryKind {
  if (value !== "album" && value !== "video") throw new UserError("Invalid category type.");
  return value;
}

export async function saveCategory(kind: CategoryKind, key: string | null, label: string) {
  return run(async (db) => {
    const k = categoryKind(kind);
    const name = str(label, "Name", 60);
    if (key) {
      check(await db.from("gallery_categories").update({ label: name }).eq("kind", k).eq("key", key));
    } else {
      const existing = check(await db.from("gallery_categories").select("key").eq("kind", k))!;
      check(
        await db.from("gallery_categories").insert({
          kind: k,
          key: freeSlug(name, ["all", ...existing.map((r) => r.key)]).slice(0, 60),
          label: name,
          sort_order: await edgeOrder(db, "gallery_categories", -1, { kind: k }),
        }),
      );
    }
    publish();
  });
}

export async function deleteCategory(kind: CategoryKind, key: string) {
  return run(async (db) => {
    check(await db.from("gallery_categories").delete().eq("kind", categoryKind(kind)).eq("key", String(key)));
    publish();
  });
}

// ---------------------------------------------------------------- projects & services

const isAllowedMedia = (url: string) => isImageKitUrl(url) || /^\/(images|videos)\/[\w./-]+$/.test(url);

export async function saveContent(
  kind: ContentKind,
  slug: string | null,
  data: unknown,
  published: boolean,
): Promise<Result<{ slug: string }>> {
  return run(async (db) => {
    if (!isContentKind(kind)) throw new UserError("Invalid content type.");
    let clean: Record<string, unknown>;
    try {
      clean = sanitizeContent(kind, data, isAllowedMedia);
    } catch (err) {
      throw new UserError(err instanceof Error ? err.message : "Invalid data.");
    }
    const values = { published: published !== false, updated_at: new Date().toISOString() };

    let finalSlug = slug;
    if (finalSlug) {
      check(
        await db
          .from("content_items")
          .update({ ...values, data: { ...clean, slug: finalSlug } })
          .eq("kind", kind)
          .eq("slug", finalSlug)
          .select("slug")
          .single(),
      );
    } else {
      const existing = check(await db.from("content_items").select("slug").eq("kind", kind))!;
      finalSlug = freeSlug(String(clean.title), ["new", ...existing.map((r) => r.slug)]);
      check(
        await db.from("content_items").insert({
          ...values,
          kind,
          slug: finalSlug,
          data: { ...clean, slug: finalSlug },
          sort_order: await edgeOrder(db, "content_items", 1, { kind }),
        }),
      );
    }
    publish();
    return { slug: finalSlug };
  });
}

export async function deleteContent(kind: ContentKind, slug: string) {
  return run(async (db) => {
    if (!isContentKind(kind)) throw new UserError("Invalid content type.");
    check(await db.from("content_items").delete().eq("kind", kind).eq("slug", String(slug)));
    publish();
  });
}

// ---------------------------------------------------------------- contact settings

export async function saveSettings(input: unknown) {
  return run(async (db) => {
    let data;
    try {
      data = sanitizeSettings(input);
    } catch (err) {
      throw new UserError(err instanceof Error ? err.message : "Invalid data.");
    }
    check(await db.from("site_settings").upsert({ id: true, data, updated_at: new Date().toISOString() }));
    publish();
  });
}

// ---------------------------------------------------------------- home & why us

export async function saveHighlights(input: unknown) {
  return run(async (db) => {
    let data;
    try {
      data = sanitizeHighlights(input, isAllowedMedia);
    } catch (err) {
      throw new UserError(err instanceof Error ? err.message : "Invalid data.");
    }
    check(await db.from("home_content").upsert({ id: true, data, updated_at: new Date().toISOString() }));
    publish();
  });
}

/** Returns the URL of a video uploaded for the home page. */
export async function confirmHomeVideo(fileId: string): Promise<Result<{ url: string }>> {
  return run(async () => {
    const file = await verifiedUpload(fileId, "/videos");
    if (file.type !== "video") throw new UserError("Please choose a video file.");
    return { url: file.url };
  });
}

// ---------------------------------------------------------------- page text

export async function savePage(page: string, input: unknown) {
  return run(async (db) => {
    if (!isPageKey(page)) throw new UserError("Unknown page.");
    let data;
    try {
      data = sanitizePage(page, input, isAllowedMedia);
    } catch (err) {
      throw new UserError(err instanceof Error ? err.message : "Invalid data.");
    }
    check(await db.from("page_content").upsert({ page, data, updated_at: new Date().toISOString() }));
    publish();
  });
}

/** Returns the URL of a picture or video uploaded for a page. */
export async function confirmPageUpload(fileId: string): Promise<Result<{ url: string }>> {
  return run(async () => ({ url: (await verifiedUpload(fileId, "/images/pages")).url }));
}

// ---------------------------------------------------------------- leads

export async function setEnquiryStatus(id: string, status: string) {
  return run(async (db) => {
    if (!ENQUIRY_STATUSES.some((s) => s === status)) throw new UserError("Invalid status.");
    check(await db.from("enquiries").update({ status }).eq("id", uuid(id)));
    revalidatePath("/admin", "layout");
  });
}

export async function deleteEnquiry(id: string) {
  return run(async (db) => {
    check(await db.from("enquiries").delete().eq("id", uuid(id)));
    revalidatePath("/admin", "layout");
  });
}
