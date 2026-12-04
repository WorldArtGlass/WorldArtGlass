// Field definitions for case-study projects and services. The editor form is
// drawn from these, and the server rebuilds saved data from them, so unknown
// keys and wrong types never reach the database.
export type Field =
  | { name: string; label: string; type: "text" | "textarea"; required?: boolean }
  | { name: string; label: string; type: "select"; options: [value: string, label: string][] }
  | { name: string; label: string; type: "image" | "video"; required?: boolean }
  | { name: string; label: string; type: "images" | "strings" | "paragraphs" }
  | { name: string; label: string; type: "rows"; columns: { name: string; label: string }[] }
  | { name: string; label: string; type: "group"; columns: { name: string; label: string }[] };

export type ContentKind = "project" | "service";

export const isContentKind = (value: unknown): value is ContentKind => value === "project" || value === "service";

const seo: Field[] = [
  { name: "metaTitle", label: "SEO title (Google)", type: "text", required: true },
  { name: "metaDescription", label: "SEO description (Google)", type: "textarea", required: true },
];

export const CONTENT: Record<ContentKind, { plural: string; path: string; fields: Field[] }> = {
  project: {
    plural: "Projects",
    path: "/projects",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "client", label: "Client", type: "text" },
      { name: "location", label: "Location", type: "text" },
      {
        name: "category",
        label: "Category (filter tab)",
        type: "select",
        options: [
          ["retail", "Retail"],
          ["corporate", "Corporate"],
          ["commercial", "Commercial"],
          ["residential", "Residential"],
        ],
      },
      { name: "categoryLabel", label: "Category label (shown on card)", type: "text" },
      { name: "tagline", label: "Tagline", type: "textarea" },
      { name: "heroImage", label: "Main image", type: "image", required: true },
      { name: "galleryImages", label: "Gallery images", type: "images" },
      { name: "featuredVideo", label: "Video (optional)", type: "video" },
      { name: "scopeOfWork", label: "Scope of work", type: "textarea" },
      { name: "area", label: "Area", type: "text" },
      { name: "completionYear", label: "Completion year", type: "text" },
      { name: "timeline", label: "Timeline", type: "text" },
      { name: "productsUsed", label: "Products used", type: "strings" },
      { name: "challenge", label: "Challenge", type: "textarea" },
      { name: "solution", label: "Solution", type: "textarea" },
      { name: "results", label: "Results", type: "strings" },
      {
        name: "clientFeedback",
        label: "Client feedback (optional)",
        type: "group",
        columns: [
          { name: "quote", label: "Quote" },
          { name: "author", label: "Author" },
          { name: "designation", label: "Designation" },
        ],
      },
      ...seo,
    ],
  },
  service: {
    plural: "Services",
    path: "/services",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "shortTitle", label: "Short title (menus)", type: "text", required: true },
      {
        name: "category",
        label: "Menu group",
        type: "select",
        options: [
          ["commercial", "Commercial / core glass"],
          ["doors-facades", "Doors & facades"],
          ["residential-decorative", "Residential & decorative"],
        ],
      },
      { name: "categoryLabel", label: "Category label", type: "text" },
      { name: "tagline", label: "Tagline", type: "textarea" },
      { name: "badge", label: "Badge", type: "text" },
      { name: "heroImage", label: "Main image", type: "image", required: true },
      { name: "featuredVideo", label: "Video (optional)", type: "video" },
      { name: "overview", label: "Overview paragraphs", type: "paragraphs" },
      {
        name: "specifications",
        label: "Specifications",
        type: "rows",
        columns: [
          { name: "label", label: "Label" },
          { name: "value", label: "Value" },
        ],
      },
      {
        name: "applications",
        label: "Applications",
        type: "rows",
        columns: [
          { name: "title", label: "Title" },
          { name: "desc", label: "Description" },
        ],
      },
      {
        name: "benefits",
        label: "Benefits",
        type: "rows",
        columns: [
          { name: "title", label: "Title" },
          { name: "desc", label: "Description" },
        ],
      },
      { name: "hardwareOptions", label: "Hardware options", type: "strings" },
      { name: "glassTypes", label: "Glass types", type: "strings" },
      {
        name: "faqs",
        label: "FAQs",
        type: "rows",
        columns: [
          { name: "q", label: "Question" },
          { name: "a", label: "Answer" },
        ],
      },
      { name: "keywords", label: "SEO keywords", type: "strings" },
      ...seo,
    ],
  },
};

const MAX_TEXT = 4000;
const MAX_ITEMS = 100;

function text(value: unknown) {
  return typeof value === "string" ? value.trim().slice(0, MAX_TEXT) : "";
}

const list = (value: unknown) => (Array.isArray(value) ? value.slice(0, MAX_ITEMS) : []);

const record = (value: unknown) => (value && typeof value === "object" ? (value as Record<string, unknown>) : {});

/** Rebuilds untrusted form data. `isAllowedMedia` restricts where media may live. */
export function sanitizeContent(
  kind: ContentKind,
  input: unknown,
  isAllowedMedia: (url: string) => boolean,
): Record<string, unknown> {
  const source = record(input);
  const out: Record<string, unknown> = {};

  const media = (value: unknown, label: string) => {
    const url = text(value);
    if (url && !isAllowedMedia(url)) throw new Error(`${label}: upload the file using the button.`);
    return url;
  };

  for (const field of CONTENT[kind].fields) {
    const value = source[field.name];
    switch (field.type) {
      case "text":
      case "textarea":
        out[field.name] = text(value);
        break;
      case "select":
        out[field.name] = field.options.some(([option]) => option === value) ? value : field.options[0][0];
        break;
      case "image":
      case "video": {
        const url = media(value, field.label);
        if (url) out[field.name] = url;
        break;
      }
      case "images":
        out[field.name] = list(value).map((v) => media(v, field.label)).filter(Boolean);
        break;
      case "strings":
      case "paragraphs":
        out[field.name] = list(value).map(text).filter(Boolean);
        break;
      case "rows":
        out[field.name] = list(value)
          .map((row) => Object.fromEntries(field.columns.map((c) => [c.name, text(record(row)[c.name])])))
          .filter((row) => Object.values(row).some(Boolean));
        break;
      case "group": {
        const group = Object.fromEntries(field.columns.map((c) => [c.name, text(record(value)[c.name])]));
        if (Object.values(group).some(Boolean)) out[field.name] = group;
        break;
      }
    }
    if ("required" in field && field.required && !out[field.name]) {
      throw new Error(`${field.label} is required.`);
    }
  }
  return out;
}

export const ENQUIRY_STATUSES = ["new", "contacted", "closed"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];
