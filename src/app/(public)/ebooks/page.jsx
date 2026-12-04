import EbooksClient from "@/components/public/ebooks/EbooksClient";
import { fetchEbooksServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "ডিজিটাল ই-বুক লাইব্রেরি | কুরআন কানন",
};

export default async function EbooksPage() {
  const initialEbooks = await fetchEbooksServer();
  return <EbooksClient initialEbooks={initialEbooks} />;
}
