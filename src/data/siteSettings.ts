// Business contact details used across the website. They are edited in the
// dashboard (Contact & Social); these values apply until something is saved there.
export type SocialLink = { label: string; href: string };

export type SiteSettings = {
  phone: string;
  phone2: string;
  whatsapp: string;
  email: string;
  street: string;
  city: string;
  pincode: string;
  state: string;
  hours: string;
  hoursNote: string;
  /** Opening hours in the schema.org format Google reads, e.g. "Mo-Sa 09:30-20:30". */
  hoursSeo: string;
  gstin: string;
  mapLink: string;
  mapEmbed: string;
  reviewsUrl: string;
  socials: SocialLink[];
};

export const DEFAULT_SETTINGS: SiteSettings = {
  phone: "+91 99855 97294",
  phone2: "+91 86392 19930",
  whatsapp: "+91 99855 97294",
  email: "world_glass@yahoo.com",
  street: "New Aghapura X Road, Habeeb Nagar, Goshamahal / Nampally",
  city: "Hyderabad",
  pincode: "500001",
  state: "Telangana",
  hours: "Monday to Saturday: 9:30 AM – 8:30 PM",
  hoursNote: "Sunday: Open by Prior Appointment",
  hoursSeo: "Mo-Sa 09:30-20:30",
  gstin: "36GPSPS7449Q1ZB",
  mapLink: "https://maps.google.com/?cid=8385085351898518265",
  mapEmbed:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3807.4770659639537!2d78.46399127592476!3d17.38883658349704!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bcb977a08053781%3A0x745dde9284eb12f9!2sWorld%20Art%20Glass!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin",
  reviewsUrl: "https://grx.me/VCOs8U",
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/worldart.glass" },
    { label: "Instagram (Alternate)", href: "https://www.instagram.com/world_art_glass" },
    { label: "Facebook", href: "https://www.facebook.com/share/18hSLNH3r2/" },
    { label: "YouTube", href: "https://youtube.com/@worldartglasshyd" },
    { label: "X / Twitter", href: "https://x.com/worldartglas" },
    { label: "Pinterest", href: "https://pin.it/v84kjUyou" },
    { label: "IndiaMART", href: "https://www.indiamart.com/world-art-glass/" },
    { label: "Justdial", href: "https://jsdl.in/DT-28DE6AI3WVY" },
    { label: "Google Business 1", href: "https://share.google/LjwoiaU2PGaRskpEf" },
    { label: "Google Business 2", href: "https://share.google/hhKA6zhrOdBuQ72eC" },
    { label: "Google Business 3", href: "https://share.google/p5tHWbdFnyY0NJ0S3" },
  ],
};
