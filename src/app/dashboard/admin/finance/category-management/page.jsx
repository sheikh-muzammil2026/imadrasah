import AdminFinanceCategoriesClient from "@/components/dashboard/AdminFinanceCategoriesClient";
import { fetchFinanceCategoriesServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "আয়-ব্যয় ক্যাটাগরি ব্যবস্থাপনা | কুরআন কানন",
};

export default async function CategoryManagementPage() {
  const initialCategories = await fetchFinanceCategoriesServer();
  return <AdminFinanceCategoriesClient initialCategories={initialCategories} />;
}
