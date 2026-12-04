import AdminSectionLoader from "@/components/dashboard/AdminSectionLoader";

export const dynamic = "force-dynamic";

export default function AdminUsersPage() {
  return <AdminSectionLoader section="users" />;
}
