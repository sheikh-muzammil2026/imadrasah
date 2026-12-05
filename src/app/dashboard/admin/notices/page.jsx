import AdminNoticesClient from "@/components/dashboard/AdminNoticesClient";
import { siteConfig } from "@/config/siteConfig";
import { fetchNoticesServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: siteConfig.pageMetadata.adminNotices.title,
};

export default async function AdminNoticesPage() {
  const initialNotices = await fetchNoticesServer();
  return <AdminNoticesClient initialNotices={initialNotices} />;
}
