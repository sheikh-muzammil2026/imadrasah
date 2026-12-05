import AdminGalleryClient from "@/components/dashboard/AdminGalleryClient";
import { siteConfig } from "@/config/siteConfig";
import { fetchGalleryServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: siteConfig.pageMetadata.adminGallery.title,
};

export default async function AdminGalleryPage() {
  const initialGallery = await fetchGalleryServer();
  return <AdminGalleryClient initialGallery={initialGallery} />;
}
