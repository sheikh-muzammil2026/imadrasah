import CareerApplicationClient from "@/components/public/career/CareerApplicationClient";
import { siteConfig } from "@/config/siteConfig";

export const metadata = {
  title: siteConfig.pageMetadata.career.title,
};

export default function CareerPage() {
  return <CareerApplicationClient />;
}
