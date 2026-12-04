import AdminFinanceReportClient from "@/components/dashboard/AdminFinanceReportClient";
import { fetchFinanceMonthlyReportServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "মাসিক আয়-ব্যয় রিপোর্ট | কুরআন কানন অ্যাডমিন",
};

export default async function AdminFinanceReportsPage() {
  const initialReport = await fetchFinanceMonthlyReportServer();
  return <AdminFinanceReportClient initialReport={initialReport} />;
}
