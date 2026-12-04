// Content of the Home and Why Us pages that is edited in the dashboard
// (Home & Why Us). These values apply until something is saved there.
export type Testimonial = { name: string; company: string; location: string; service: string; rating: number; review: string };
export type Faq = { q: string; a: string };
/** Estimator rates in rupees per sq.ft. `rate12` applies to 12mm toughened. */
export type Rate = { name: string; rate: number; rate12: number | null };
export type Client = { name: string; sub: string; badge: string; color: ClientColor; project: string };
export type HomeVideo = { title: string; caption: string; url: string };

export type Highlights = {
  years: string;
  projects: string;
  rating: string;
  reviews: string;
  testimonials: Testimonial[];
  faqs: Faq[];
  rates: Rate[];
  clients: Client[];
  videos: HomeVideo[];
};

// Class names are written out in full so Tailwind can find them.
export const CLIENT_COLORS = {
  blue: { label: "Blue", badge: "bg-blue-600", hover: "group-hover:text-blue-700" },
  red: { label: "Red", badge: "bg-red-700", hover: "group-hover:text-red-700" },
  black: { label: "Black", badge: "bg-black", hover: "group-hover:text-slate-800" },
  amber: { label: "Amber", badge: "bg-amber-600", hover: "group-hover:text-amber-700" },
  green: { label: "Green", badge: "bg-emerald-600", hover: "group-hover:text-emerald-700" },
  grey: { label: "Dark grey", badge: "bg-slate-800", hover: "group-hover:text-slate-800" },
};
export type ClientColor = keyof typeof CLIENT_COLORS;

/** Replaces {years}, {address} and the like in text typed in the dashboard. */
export const fillText = (text: string, values: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);

export const DEFAULT_HIGHLIGHTS: Highlights = {
  years: "19+",
  projects: "1,500+",
  rating: "4.9",
  reviews: "188",
  testimonials: [
    {
      name: "Sandeep Reddy",
      company: "Tech Mahindra Partner Facility",
      location: "Hitec City, Hyderabad",
      service: "Office Glass Partitions",
      rating: 5,
      review:
        "World Art Glass installed over 3,500 sq.ft of 12mm Saint-Gobain acoustic glass partitions for our IT corporate cabins in Hitec City. The acoustic isolation is outstanding, and their team completed the handover 2 days ahead of schedule with full GST documentation.",
    },
    {
      name: "Kavitha Nambiar",
      company: "Studio Artha Architects",
      location: "Banjara Hills, Hyderabad",
      service: "Black Slim Partitions & Fluted Glass",
      rating: 5,
      review:
        "As an interior architect, I am extremely particular about sightlines and finishes. World Art Glass's 45mm matte black slim profile partitions and fluted telescopic doors for our luxury villa project were executed with millimeter precision. Highly recommended!",
    },
    {
      name: "Mohammed Imran",
      company: "Prime Commercial Properties",
      location: "Gachibowli, Hyderabad",
      service: "Spider Glass Facades & ACP",
      rating: 5,
      review:
        "We hired World Art Glass for structural spider glazing and ACP cladding on our commercial showroom front. Their factory-direct pricing saved us nearly 20% compared to intermediary contractors, with 100% genuine Saint-Gobain glass.",
    },
    {
      name: "Dr. Vikram Joshi",
      company: "Private Luxury Residence",
      location: "Jubilee Hills, Hyderabad",
      service: "Shower Cubicles & Balustrades",
      rating: 5,
      review:
        "They installed frameless 10mm shower cubicles and 12mm balcony glass railings with SS 316 spigots in our Jubilee Hills bungalow. Flawless workmanship, clean execution, and dependable after-sales support.",
    },
  ],
  faqs: [
    {
      q: "When was World Art Glass founded and how many years of experience do you have?",
      a: "World Art Glass was established in Hyderabad in 2007. We bring over {years} years of dedicated industry experience specializing exclusively in architectural glass fabrication, Saint-Gobain toughened safety glass supply, office glass partitions, and commercial facades.",
    },
    {
      q: "Where is your factory and workshop located?",
      a: "Our central fabrication workshop and flagship showroom is strategically located at {address}. Equipped with automated CNC diamond edge polishing machines, computer-controlled water-jet cutting, and precision digital laser measuring tools.",
    },
    {
      q: "How can I verify that the glass is genuine Saint-Gobain Toughened Glass?",
      a: "Every single glass sheet supplied and installed by World Art Glass Hyderabad features the permanent laser-engraved Saint-Gobain trademark and toughened glass quality certification code. As trusted Toughened Glass Dealers in Hyderabad, we also issue official GST Tax invoices specifying the Saint-Gobain batch details.",
    },
    {
      q: "Do you provide free laser site measurement across Hyderabad?",
      a: "Yes! We offer 100% free site visits anywhere in Hyderabad, Telangana — including Banjara Hills, Jubilee Hills, Hitec City, Gachibowli, Madhapur, Financial District, Nanakramguda, Begumpet, and Secunderabad. Our technical supervisor brings digital laser measurement tools to ensure millimetric precision.",
    },
    {
      q: "What hardware and fitting brands do you install?",
      a: "We exclusively use heavy-duty architectural grade stainless steel (SS 304 / 316), spider glass fittings, and slim profile aluminium frames from Dorma, Ozone, Geze, and certified hardware manufacturers with anti-rust warranties.",
    },
  ],
  rates: [
    { name: "Office Glass Partitions", rate: 230, rate12: 280 },
    { name: "Black Slim Profile 45mm", rate: 330, rate12: 380 },
    { name: "10mm Shower Cubicle", rate: 360, rate12: null },
    { name: "Glass Balustrades & Railings", rate: 480, rate12: null },
    { name: "Toughened Glass Supply Only", rate: 140, rate12: 180 },
  ],
  clients: [
    { name: "Reliance Jio Stores", sub: "Retail Glass Storefronts", badge: "Jio", color: "blue", project: "jio-stores-retail-facade" },
    { name: "Peter England", sub: "Aditya Birla Fashion Showroom", badge: "PE", color: "red", project: "peter-england-retail-front" },
    { name: "Being Human", sub: "Mall Retail Elevators & Doors", badge: "BH", color: "black", project: "being-human-clothing-store" },
    { name: "Hindware Experience", sub: "Spider Glazing & ACP Cladding", badge: "HW", color: "amber", project: "hindware-experience-centre" },
    { name: "Hitec City & Gachibowli", sub: "Corporate Executive Cabins", badge: "IT", color: "grey", project: "" },
  ],
  videos: [
    {
      title: "Curved Rose-Gold Slim Profile Cabins",
      caption: "Hitec City, Hyderabad • 12mm Toughened Glass",
      url: "https://ik.imagekit.io/igzhba9oh/worldartglass/videos/luxury_office_curved_glass_showcase.mp4",
    },
    {
      title: "Black Slim 45mm Double Doors Demo",
      caption: "Financial District, Gachibowli • Dorma Closer",
      url: "https://ik.imagekit.io/igzhba9oh/worldartglass/videos/gallery_black_slim_double_doors_demo.mp4",
    },
    {
      title: "Hindware Showroom Spider Glazing",
      caption: "Hyderabad • SS 316 Spider Fittings & ACP",
      url: "https://ik.imagekit.io/igzhba9oh/worldartglass/videos/gallery_spider_glazing_site.mp4",
    },
  ],
};
