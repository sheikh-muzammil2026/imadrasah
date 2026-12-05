import FaqPageClient from "@/components/public/faq/FaqPageClient";
import { siteConfig } from "@/config/siteConfig";

export const metadata = {
  title: siteConfig.pageMetadata.faq.title,
};

export default function FAQPage() {
  return <FaqPageClient />;
}
