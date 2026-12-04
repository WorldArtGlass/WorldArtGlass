// Rebuilds the contact settings form from untrusted data. Every link must be
// https, so nothing like "javascript:" can reach the website.
import type { SiteSettings, SocialLink } from "@/data/siteSettings";

const MAX_SOCIALS = 20;

function text(value: unknown, label: string, max: number, required = true) {
  const result = typeof value === "string" ? value.trim() : "";
  if (required && !result) throw new Error(`${label} is required.`);
  if (result.length > max) throw new Error(`${label} is too long (max ${max} characters).`);
  return result;
}

function phone(value: unknown, label: string, required = true) {
  const result = text(value, label, 20, required);
  if (!result) return "";
  const digits = result.replace(/\D/g, "").length;
  if (!/^\+?[0-9 ()-]+$/.test(result) || digits < 10 || digits > 15) {
    throw new Error(`${label}: enter a valid number, e.g. +91 98765 43210.`);
  }
  return result;
}

function link(value: unknown, label: string, required = true, max = 500) {
  const result = text(value, label, max, required);
  if (!result) return "";
  let url: URL;
  try {
    url = new URL(result);
  } catch {
    throw new Error(`${label}: enter the full link, starting with https://`);
  }
  if (url.protocol !== "https:") throw new Error(`${label}: the link must start with https://`);
  return url.href;
}

/** Accepts the embed link, or the whole <iframe> code that Google Maps copies. */
function mapEmbed(value: unknown) {
  const raw = typeof value === "string" ? value.trim() : "";
  const source = raw.match(/src="([^"]+)"/)?.[1] ?? raw;
  const result = link(source, "Map embed", true, 2000);
  if (!result.startsWith("https://www.google.com/maps/embed?")) {
    throw new Error('Map embed: in Google Maps choose Share, then "Embed a map", and paste that code.');
  }
  return result;
}

export function sanitizeSettings(input: unknown): SiteSettings {
  const source = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;

  const email = text(source.email, "Email", 200);
  if (!/^[^\s@<>"'?&]+@[^\s@<>"'?&]+\.[^\s@<>"'?&]+$/.test(email)) throw new Error("Email: enter a valid email address.");

  const rows = Array.isArray(source.socials) ? source.socials : [];
  if (rows.length > MAX_SOCIALS) throw new Error(`Add at most ${MAX_SOCIALS} social links.`);
  const socials: SocialLink[] = [];
  for (const row of rows) {
    const { label, href } = (row ?? {}) as Partial<SocialLink>;
    if (!String(label ?? "").trim() && !String(href ?? "").trim()) continue;
    const name = text(label, "Social link name", 40);
    socials.push({ label: name, href: link(href, name) });
  }

  return {
    phone: phone(source.phone, "Phone"),
    phone2: phone(source.phone2, "Second phone", false),
    whatsapp: phone(source.whatsapp, "WhatsApp number"),
    email,
    street: text(source.street, "Street address", 200),
    city: text(source.city, "City", 80),
    pincode: text(source.pincode, "PIN code", 12),
    state: text(source.state, "State", 80),
    hours: text(source.hours, "Working hours", 120),
    hoursNote: text(source.hoursNote, "Sunday / holiday note", 120, false),
    hoursSeo: text(source.hoursSeo, "Hours for Google", 80, false),
    gstin: text(source.gstin, "GSTIN", 20),
    mapLink: link(source.mapLink, "Google Maps link"),
    mapEmbed: mapEmbed(source.mapEmbed),
    reviewsUrl: link(source.reviewsUrl, "Google reviews link", false),
    socials,
  };
}
