import EbooksClient from "@/components/public/ebooks/EbooksClient";
import { siteConfig } from "@/config/siteConfig";
import { fetchEbooksServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: siteConfig.pageMetadata.ebooks.title,
};

export default async function EbooksPage() {
  const initialEbooks = await fetchEbooksServer();
  return <EbooksClient initialEbooks={initialEbooks} />;
}
