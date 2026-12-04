"use server";

// Public on purpose: website visitors are not signed in. All it can do is add one
// lead, after validating the fields and applying the limits in add_enquiry().
// The secret key stays on the server; browsers have no access to the table.
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { createClient } from "@supabase/supabase-js";

export type EnquiryInput = {
  name: string;
  phone: string;
  email: string;
  service: string;
  location: string;
  area: string;
  notes: string;
  fileName: string;
  sourcePage: string;
  /** Honeypot: people never see this field. */
  trap: string;
};

/** Trimmed text without control characters, cut to `max` characters. */
function clean(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  const text = value.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "").trim();
  return Array.from(text).slice(0, max).join("");
}

export async function submitEnquiry(input: EnquiryInput): Promise<{ saved: boolean }> {
  try {
    // Bots get the same answer as everyone else.
    if (input?.trap) return { saved: true };

    const name = clean(input?.name, 120);
    const rawPhone = clean(input?.phone, 30);
    const digits = rawPhone.replace(/\D/g, "");
    if (!name || digits.length < 7 || digits.length > 15) return { saved: false };

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const secret = process.env.SUPABASE_Secret_key;
    if (!url || !secret) {
      console.error("[enquiry] Supabase URL or secret key is not set; lead not saved.");
      return { saved: false };
    }

    const email = clean(input.email, 200);
    const list = await headers();
    const ip = list.get("x-real-ip") ?? list.get("x-forwarded-for")?.split(",")[0].trim() ?? "";

    const db = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await db.rpc("add_enquiry", {
      p_lead: {
        name,
        phone: (rawPhone.startsWith("+") ? "+" : "") + digits,
        email: /^[^\s@]+@[^\s@]+$/.test(email) ? email : "",
        service: clean(input.service, 120),
        location: clean(input.location, 120),
        area: clean(input.area, 60),
        notes: clean(input.notes, 2000),
        file_name: clean(input.fileName, 200),
        source_page: clean(input.sourcePage, 120),
      },
      // Only a keyed hash is stored, enough to rate limit without keeping addresses.
      p_ip_hash: ip ? createHmac("sha256", secret).update(ip).digest("hex") : "",
    });
    if (error) throw new Error(error.message);
    return { saved: data === true };
  } catch (err) {
    console.error("[enquiry]", err);
    return { saved: false };
  }
}
