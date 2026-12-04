import GalleryView from "@/components/GalleryView";
import { getGallery } from "@/lib/content";

export default async function GalleryPage() {
  return <GalleryView {...(await getGallery())} />;
}
