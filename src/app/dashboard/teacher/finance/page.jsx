import RoleFinanceHistoryClient from "@/components/dashboard/RoleFinanceHistoryClient";
import { fetchMyFinanceHistoryServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "বেতন ও হাদিয়া বিবরণী | কুরআন কানন শিক্ষক প্যানেল",
};

export default async function TeacherFinancePage() {
  const initialData = await fetchMyFinanceHistoryServer();
  return <RoleFinanceHistoryClient role="teacher" initialData={initialData} />;
}
