import AdminFinanceCategoriesClient from "@/components/dashboard/AdminFinanceCategoriesClient";
import { siteConfig } from "@/config/siteConfig";
import { fetchFinanceCategoriesServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: siteConfig.pageMetadata.adminFinanceCategory.title,
};

export default async function CategoryManagementPage() {
  const initialCategories = await fetchFinanceCategoriesServer();
  return <AdminFinanceCategoriesClient initialCategories={initialCategories} />;
}
