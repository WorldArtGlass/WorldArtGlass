// Original site videos. Used to seed the database and as an offline fallback.

export const galleryVideoCategories = [
  { key: "partitions", label: "Office Partitions" },
  { key: "residential", label: "Shower & Villas" },
  { key: "facades", label: "Facades & Railings" },
  { key: "interiors", label: "Interiors & Mirrors" },
];

export type GalleryVideo = {
  id: string;
  title: string;
  category: string;
  categoryLabel: string;
  location: string;
  src: string;
};

export const galleryVideos: GalleryVideo[] = [
  {
    id: "v-curved-rose-gold",
    title: "Curved Rose-Gold Slim Profile Cabins",
    category: "partitions",
    categoryLabel: "Office Partitions",
    location: "Hitec City, Hyderabad",
    src: "/videos/luxury_office_curved_glass_showcase.mp4"
  },
  {
    id: "v-fluted-telescopic",
    title: "Fluted Glass Telescopic Sliding Partition",
    category: "interiors",
    categoryLabel: "Interiors & Mirrors",
    location: "Jubilee Hills, Hyderabad",
    src: "/videos/gallery_fluted_telescopic_partition.mp4"
  },
  {
    id: "v-client-review-nanakramguda",
    title: "Client Review — Double Slim Glass Doors",
    category: "partitions",
    categoryLabel: "Office Partitions",
    location: "Nanakramguda, Hyderabad",
    src: "/videos/gallery_client_review_nanakramguda.mp4"
  },
  {
    id: "v-shower-cubicle-site",
    title: "10mm Black-Profile Sliding Shower Cubicle",
    category: "residential",
    categoryLabel: "Shower & Villas",
    location: "Banjara Hills, Hyderabad",
    src: "/videos/gallery_shower_cubicle_site.mp4"
  },
  {
    id: "v-spider-glazing-site",
    title: "Spider Glass Facade — Hindware Showroom",
    category: "facades",
    categoryLabel: "Facades & Railings",
    location: "Hyderabad, Telangana",
    src: "/videos/gallery_spider_glazing_site.mp4"
  },
  {
    id: "v-commercial-facade",
    title: "Commercial Structural Spider Glazing",
    category: "facades",
    categoryLabel: "Facades & Railings",
    location: "Hyderabad, Telangana",
    src: "/videos/gallery_commercial_facade_elevation.mp4"
  },
  {
    id: "v-black-slim-double-doors",
    title: "Black Slim 45mm Double Glass Doors",
    category: "partitions",
    categoryLabel: "Office Partitions",
    location: "Madhapur, Hyderabad",
    src: "/videos/gallery_black_slim_double_doors_demo.mp4"
  },
  {
    id: "v-black-profile-cabins",
    title: "Black Slim Profile Office Cabin Suite",
    category: "partitions",
    categoryLabel: "Office Partitions",
    location: "Gachibowli, Hyderabad",
    src: "/videos/gallery_black_profile_office_cabins.mp4"
  },
  {
    id: "v-rosegold-telescopic-kitchen",
    title: "Rose-Gold 4-Panel Telescopic Fluted Partition",
    category: "interiors",
    categoryLabel: "Interiors & Mirrors",
    location: "Jubilee Hills, Hyderabad",
    src: "/videos/gallery_rosegold_telescopic_kitchen_partition.mp4"
  },
  {
    id: "v-frosted-black-shower",
    title: "Frosted Black-Frame Sliding Shower Enclosure",
    category: "residential",
    categoryLabel: "Shower & Villas",
    location: "Banjara Hills, Hyderabad",
    src: "/videos/gallery_frosted_black_sliding_shower.mp4"
  },
  {
    id: "v-black-slim-corporate-office",
    title: "Black Slim Profile Glass Partitions — Corporate Office",
    category: "partitions",
    categoryLabel: "Office Partitions",
    location: "Hyderabad, Telangana",
    src: "/videos/project_black-slim-office-partitions.mp4"
  },
  {
    id: "v-hindware-experience-centre",
    title: "Hindware Experience Centre — Spider Glazing Site Update",
    category: "facades",
    categoryLabel: "Facades & Railings",
    location: "Jubilee Hills, Hyderabad",
    src: "/videos/project_hindware-experience-centre-spider-glazing.mp4"
  },
  {
    id: "v-government-coloured-glass",
    title: "Government Project — Coloured Glass Facade",
    category: "facades",
    categoryLabel: "Facades & Railings",
    location: "Telangana",
    src: "/videos/project_government-coloured-glass-facade.mp4"
  },
  {
    id: "v-aristo-sliding-wardrobe",
    title: "Black Glass Sliding Wardrobe Shutters",
    category: "interiors",
    categoryLabel: "Interiors & Mirrors",
    location: "Hyderabad, Telangana",
    src: "/videos/project_aristo-sliding-wardrobes.mp4"
  }
];
