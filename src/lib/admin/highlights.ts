// Rebuilds the "Home & Why Us" form from untrusted data. Messages name the row,
// so the person editing knows what to fix.
import type { Highlights } from "@/data/highlights";

const COLORS = ["blue", "red", "black", "amber", "green", "grey"] as const;

type Row = Record<string, unknown>;

const record = (value: unknown): Row => (value && typeof value === "object" ? (value as Row) : {});

function text(value: unknown, label: string, max: number, required = true) {
  const result = typeof value === "string" ? value.trim() : "";
  if (required && !result) throw new Error(`${label} is required.`);
  if (result.length > max) throw new Error(`${label} is too long (max ${max} characters).`);
  return result;
}

function whole(value: unknown, label: string, min: number, max: number) {
  const result = Number(value);
  if (!Number.isInteger(result) || result < min || result > max) {
    throw new Error(`${label} must be a whole number from ${min} to ${max}.`);
  }
  return result;
}

/** Each row of a list, skipping rows where every text box was left empty. */
function rows<T>(value: unknown, name: string, max: number, keys: string[], build: (row: Row, label: string) => T): T[] {
  const list = Array.isArray(value) ? value : [];
  if (list.length > max) throw new Error(`${name}: add at most ${max}.`);
  return list
    .map(record)
    .filter((row) => keys.some((key) => String(row[key] ?? "").trim()))
    .map((row, index) => build(row, `${name} ${index + 1}`));
}

export function sanitizeHighlights(input: unknown, isAllowedMedia: (url: string) => boolean): Highlights {
  const source = record(input);

  const rating = text(source.rating, "Google rating", 3);
  if (!/^[1-5](\.\d)?$/.test(rating) || Number(rating) > 5) throw new Error("Google rating: enter a number like 4.9.");
  const reviews = text(source.reviews, "Number of reviews", 7);
  if (!/^\d+$/.test(reviews)) throw new Error("Number of reviews: digits only, e.g. 188.");

  return {
    years: text(source.years, "Years of experience", 10),
    projects: text(source.projects, "Completed installations", 12),
    rating,
    reviews,
    testimonials: rows(source.testimonials, "Review", 30, ["name", "review"], (row, label) => ({
      name: text(row.name, `${label}: name`, 80),
      company: text(row.company, `${label}: company`, 120, false),
      location: text(row.location, `${label}: location`, 120, false),
      service: text(row.service, `${label}: service`, 120, false),
      rating: whole(row.rating, `${label}: stars`, 1, 5),
      review: text(row.review, `${label}: review text`, 800),
    })),
    faqs: rows(source.faqs, "FAQ", 30, ["q", "a"], (row, label) => ({
      q: text(row.q, `${label}: question`, 200),
      a: text(row.a, `${label}: answer`, 1500),
    })),
    rates: rows(source.rates, "Rate", 12, ["name", "rate"], (row, label) => ({
      name: text(row.name, `${label}: name`, 60),
      rate: whole(row.rate, `${label}: rate`, 1, 100000),
      rate12: String(row.rate12 ?? "").trim() ? whole(row.rate12, `${label}: 12mm rate`, 1, 100000) : null,
    })),
    clients: rows(source.clients, "Client", 12, ["name"], (row, label) => {
      const project = text(row.project, `${label}: project`, 100, false);
      if (project && !/^[a-z0-9-]+$/.test(project)) throw new Error(`${label}: choose a project from the list.`);
      return {
        name: text(row.name, `${label}: name`, 60),
        sub: text(row.sub, `${label}: second line`, 80, false),
        badge: text(row.badge, `${label}: badge letters`, 3),
        color: COLORS.find((color) => color === row.color) ?? "grey",
        project,
      };
    }),
    videos: rows(source.videos, "Video", 6, ["title", "url"], (row, label) => {
      const url = text(row.url, `${label}: video file`, 600);
      if (!isAllowedMedia(url)) throw new Error(`${label}: choose a site video or upload one.`);
      return { title: text(row.title, `${label}: title`, 120), caption: text(row.caption, `${label}: caption`, 160, false), url };
    }),
  };
}
