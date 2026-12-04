import AdminCertificatesClient from "@/components/dashboard/AdminCertificatesClient";
import {
  fetchCourseEnrollmentsServer,
  fetchUsersServer,
} from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "সনদ ও সার্টিফিকেট জেনারেটর | কুরআন কানন",
};

export default async function AdminCertificatesPage() {
  const [initialEnrollments, initialStudents] = await Promise.all([
    fetchCourseEnrollmentsServer(),
    fetchUsersServer({ role: "student" }),
  ]);

  return (
    <AdminCertificatesClient
      initialEnrollments={initialEnrollments}
      initialStudents={initialStudents}
    />
  );
}
