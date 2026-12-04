// Editable headings, paragraphs, cards and pictures of the main pages. The fields
// and their original values live in src/data/pageText.json; the database only
// holds what has been changed in the dashboard. Safe for server and client.
import definitions from "@/data/pageText.json";
import { fillText, type Highlights } from "@/data/highlights";
import { imageUrl, videoUrl } from "@/lib/media";

export type Item = Record<string, string>;
export type Column = { name: string; label: string; type: "text" | "textarea" | "image" | "lines" };
export type PageField =
  | { name: string; label: string; type: "text" | "textarea" | "image" | "video" | "lines"; value: string }
  | { name: string; label: string; type: "items"; value: Item[]; columns: Column[] };
export type PageDefinition = { label: string; path: string; sections: { title: string; fields: PageField[] }[] };

export type PageKey = keyof typeof definitions;
export const PAGES = definitions as unknown as Record<PageKey, PageDefinition>;
export const isPageKey = (value: unknown): value is PageKey => typeof value === "string" && Object.hasOwn(PAGES, value);

export type Changes = Record<string, string | Item[]>;
export type SavedPages = Partial<Record<string, Changes>>;

export const pageFields = (key: PageKey) => PAGES[key].sections.flatMap((section) => section.fields);

/** What {years}, {gstin} and the like stand for. */
export function pageVariables(highlights: Highlights, site: { street: string; address: string; gstin: string }, services: number) {
  return {
    years: highlights.years,
    yearsCount: highlights.years.replace(/\+$/, ""),
    projects: highlights.projects,
    projectsCount: highlights.projects.replace(/\+$/, ""),
    rating: highlights.rating,
    reviews: highlights.reviews,
    street: site.street,
    address: site.address,
    gstin: site.gstin,
    services: String(services),
  };
}

/** Pictures are resized for display; videos are served as stored. */
const display = (type: string, value: string, width: number) =>
  type === "image" ? imageUrl(value, width) : type === "video" ? videoUrl(value) : value;

/** Saved changes over the originals, with placeholders filled in and media sized. */
export function resolvePage(key: PageKey, saved: Changes | undefined, variables: Record<string, string>) {
  const t: Record<string, string> = {};
  const items: Record<string, Item[]> = {};
  for (const field of pageFields(key)) {
    const change = saved?.[field.name];
    if (field.type === "items") {
      const rows = Array.isArray(change) && change.length ? change : field.value;
      items[field.name] = rows.map((row) =>
        Object.fromEntries(
          Object.entries(row).map(([name, value]) => {
            const type = field.columns.find((column) => column.name === name)?.type ?? "text";
            return [name, display(type, fillText(value, variables), 1200)];
          }),
        ),
      );
    } else {
      t[field.name] = display(field.type, fillText(typeof change === "string" && change ? change : field.value, variables), 1920);
    }
  }
  return { t, items };
}
