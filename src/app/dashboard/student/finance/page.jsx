import RoleFinanceHistoryClient from "@/components/dashboard/RoleFinanceHistoryClient";
import { fetchMyFinanceHistoryServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "ফি ও পেমেন্ট হিস্ট্রি | কুরআন কানন শিক্ষার্থী প্যানেল",
};

export default async function StudentFinancePage() {
  const initialData = await fetchMyFinanceHistoryServer();
  return <RoleFinanceHistoryClient role="student" initialData={initialData} />;
}
