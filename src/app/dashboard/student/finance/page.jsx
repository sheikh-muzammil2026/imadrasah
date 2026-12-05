import RoleFinanceHistoryClient from "@/components/dashboard/RoleFinanceHistoryClient";
import { siteConfig } from "@/config/siteConfig";
import { fetchMyFinanceHistoryServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: siteConfig.pageMetadata.studentFinance.title,
};

export default async function StudentFinancePage() {
  const initialData = await fetchMyFinanceHistoryServer();
  return <RoleFinanceHistoryClient role="student" initialData={initialData} />;
}
