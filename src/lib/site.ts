// Ready-to-use forms of the contact settings. Safe for server and client.
import type { SiteSettings } from "@/data/siteSettings";

/** Digits with the country code; a bare 10 digit number is taken to be Indian. */
function international(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return !phone.trim().startsWith("+") && digits.length === 10 ? `91${digits}` : digits;
}

export function siteInfo(settings: SiteSettings) {
  return {
    ...settings,
    phoneNumber: `+${international(settings.phone)}`,
    phoneHref: `tel:+${international(settings.phone)}`,
    phone2Href: settings.phone2 ? `tel:+${international(settings.phone2)}` : "",
    whatsappUrl: `https://wa.me/${international(settings.whatsapp)}`,
    address: `${settings.street}, ${settings.city} – ${settings.pincode}, ${settings.state}`,
  };
}

export type SiteInfo = ReturnType<typeof siteInfo>;

/** JSON for a <script> tag: "<" is escaped so no value can close the tag. */
export const jsonLdHtml = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
