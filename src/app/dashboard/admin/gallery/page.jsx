import AdminGalleryClient from "@/components/dashboard/AdminGalleryClient";
import { fetchGalleryServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "ফটো ও ভিডিও গ্যালারি ব্যবস্থাপনা | কুরআন কানন",
};

export default async function AdminGalleryPage() {
  const initialGallery = await fetchGalleryServer();
  return <AdminGalleryClient initialGallery={initialGallery} />;
}
