import AdminEbooksClient from "@/components/dashboard/AdminEbooksClient";
import { siteConfig } from "@/config/siteConfig";
import { fetchEbooksServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: siteConfig.pageMetadata.adminEbooks.title,
};

export default async function AdminEbooksPage() {
  const initialEbooks = await fetchEbooksServer();
  return <AdminEbooksClient initialEbooks={initialEbooks} />;
}
