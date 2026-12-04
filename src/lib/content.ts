// Public website data, read from Supabase with the publishable key (RLS applies).
// If Supabase cannot be reached, the bundled files in src/data are used.
import "server-only";
import { createClient } from "@supabase/supabase-js";
import { imageUrl, videoUrl } from "@/lib/media";
import { siteInfo } from "@/lib/site";
import { isPageKey, pageVariables, resolvePage, type PageKey, type SavedPages } from "@/lib/pageText";
import { galleryCategories, galleryProjects, type GalleryProject } from "@/data/galleryData";
import { galleryVideoCategories, galleryVideos, type GalleryVideo } from "@/data/galleryVideosData";
import { ALL_PROJECTS, type ProjectDetail } from "@/data/projectsData";
import { ALL_SERVICES, type ServiceDetail } from "@/data/servicesData";
import { DEFAULT_SETTINGS, type SiteSettings } from "@/data/siteSettings";
import { DEFAULT_HIGHLIGHTS, type Highlights } from "@/data/highlights";

export const CONTENT_TAG = "content";

export type Category = { key: string; label: string };

export type GalleryContent = {
  categories: Category[];
  projects: GalleryProject[];
  videoCategories: Category[];
  videos: GalleryVideo[];
};

function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_Publishable_key;
  if (!url || !key) throw new Error("Supabase environment variables are not set");
  return createClient(url, key, {
    auth: { persistSession: false },
    global: {
      fetch: (input, init) => fetch(input, { ...init, next: { revalidate: 300, tags: [CONTENT_TAG] } }),
    },
  });
}

function reportFallback(what: string, err: unknown) {
  console.error(`[content] Using bundled ${what}:`, err instanceof Error ? err.message : err);
}

type AlbumRow = {
  slug: string;
  title: string;
  location: string;
  category: GalleryProject["category"];
  cover_url: string | null;
  gallery_media: { type: "image" | "video"; url: string }[];
};

export async function getGallery(): Promise<GalleryContent> {
  try {
    const db = publicClient();
    const [categories, albums, videos] = await Promise.all([
      db.from("gallery_categories").select("kind, key, label").order("sort_order").order("label"),
      db
        .from("gallery_projects")
        .select("slug, title, location, category, cover_url, gallery_media(type, url)")
        .eq("published", true)
        .order("sort_order")
        .order("created_at", { ascending: false })
        .order("sort_order", { referencedTable: "gallery_media" }),
      db
        .from("gallery_videos")
        .select("id, title, category, location, url")
        .eq("published", true)
        .order("sort_order")
        .order("created_at", { ascending: false }),
    ]);
    const error = categories.error ?? albums.error ?? videos.error;
    if (error) throw new Error(error.message);

    const videoCategories = categories.data!.filter((c) => c.kind === "video");
    return {
      categories: categories.data!.filter((c) => c.kind === "album"),
      videoCategories,
      projects: (albums.data as unknown as AlbumRow[])
        // An album without any photo or video has nothing to show yet.
        .filter((a) => a.gallery_media.length > 0)
        .map((a) => {
          const images = a.gallery_media.filter((m) => m.type === "image");
          const cover = a.cover_url ?? images[0]?.url;
          return {
            slug: a.slug,
            title: a.title,
            location: a.location,
            category: a.category,
            cover: cover ? imageUrl(cover, 800) : "/images/world_art_glass_emblem.png",
            photoCount: images.length,
            media: a.gallery_media.map((m) =>
              m.type === "video"
                ? { type: m.type, src: videoUrl(m.url) }
                : { type: m.type, src: imageUrl(m.url, 1920), thumb: imageUrl(m.url, 240) },
            ),
          };
        }),
      videos: videos.data!.map((v) => ({
        id: v.id,
        title: v.title,
        category: v.category,
        categoryLabel: videoCategories.find((c) => c.key === v.category)?.label ?? "",
        location: v.location,
        src: videoUrl(v.url),
      })),
    };
  } catch (err) {
    reportFallback("gallery", err);
    return {
      categories: galleryCategories,
      projects: galleryProjects,
      videoCategories: galleryVideoCategories,
      videos: galleryVideos,
    };
  }
}

async function getItems<T extends ProjectDetail | ServiceDetail>(kind: "project" | "service", fallback: T[]): Promise<T[]> {
  try {
    const { data, error } = await publicClient()
      .from("content_items")
      .select("slug, data")
      .eq("kind", kind)
      .eq("published", true)
      .order("sort_order")
      .order("slug");
    if (error) throw new Error(error.message);
    return data.map((row) => {
      const item = { ...(row.data as T), slug: row.slug };
      if (item.featuredVideo) item.featuredVideo = videoUrl(item.featuredVideo);
      return item;
    });
  } catch (err) {
    reportFallback(`${kind}s`, err);
    return fallback;
  }
}

export async function getSettings(): Promise<SiteSettings> {
  try {
    const { data, error } = await publicClient().from("site_settings").select("data").maybeSingle();
    if (error) throw new Error(error.message);
    // Anything not saved yet keeps its bundled value.
    return { ...DEFAULT_SETTINGS, ...(data?.data as Partial<SiteSettings> | undefined) };
  } catch (err) {
    reportFallback("contact details", err);
    return DEFAULT_SETTINGS;
  }
}

const sizedVideos = (content: Highlights) => ({ ...content, videos: content.videos.map((video) => ({ ...video, url: videoUrl(video.url) })) });

export async function getHighlights(): Promise<Highlights> {
  try {
    const { data, error } = await publicClient().from("home_content").select("data").maybeSingle();
    if (error) throw new Error(error.message);
    const merged = { ...DEFAULT_HIGHLIGHTS, ...(data?.data as Partial<Highlights> | undefined) };
    return sizedVideos(merged);
  } catch (err) {
    reportFallback("home content", err);
    return sizedVideos(DEFAULT_HIGHLIGHTS);
  }
}

/** Page text and pictures changed in the dashboard. */
export async function getPages(): Promise<SavedPages> {
  try {
    const { data, error } = await publicClient().from("page_content").select("page, data");
    if (error) throw new Error(error.message);
    const pages: SavedPages = {};
    for (const row of data) {
      if (!isPageKey(row.page)) continue;
      pages[row.page] = row.data as NonNullable<SavedPages[string]>;
    }
    return pages;
  } catch (err) {
    reportFallback("page text", err);
    return {};
  }
}

/** For server components; client components use usePageText(). */
export async function getPageText(key: PageKey) {
  const [pages, highlights, settings, services] = await Promise.all([getPages(), getHighlights(), getSettings(), getServices()]);
  return resolvePage(key, pages[key], pageVariables(highlights, siteInfo(settings), services.length));
}

export const getProjects = () => getItems<ProjectDetail>("project", ALL_PROJECTS);
export const getServices = () => getItems<ServiceDetail>("service", ALL_SERVICES);
