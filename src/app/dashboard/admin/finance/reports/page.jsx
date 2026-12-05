import AdminFinanceReportClient from "@/components/dashboard/AdminFinanceReportClient";
import { siteConfig } from "@/config/siteConfig";
import { fetchFinanceMonthlyReportServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: siteConfig.pageMetadata.adminFinanceReports.title,
};

export default async function AdminFinanceReportsPage() {
  const initialReport = await fetchFinanceMonthlyReportServer();
  return <AdminFinanceReportClient initialReport={initialReport} />;
}
