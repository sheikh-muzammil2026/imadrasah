import AdminStudentFeeTrackerClient from "@/components/dashboard/AdminStudentFeeTrackerClient";
import { siteConfig } from "@/config/siteConfig";
import { fetchStudentFeeStatusServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: siteConfig.pageMetadata.adminStudentFees.title,
};

export default async function AdminStudentFeesPage() {
  const initialData = await fetchStudentFeeStatusServer();
  return <AdminStudentFeeTrackerClient initialData={initialData} />;
}
