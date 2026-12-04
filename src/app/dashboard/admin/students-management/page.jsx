import { redirect } from "next/navigation";

const TAB_TO_ROUTE = {
  students: "/dashboard/admin/students-management/directory",
  directory: "/dashboard/admin/students-management/directory",
  admissions: "/dashboard/admin/students-management/admissions",
  batches: "/dashboard/admin/students-management/batches",
  attendance: "/dashboard/admin/students-management/attendance",
  reports: "/dashboard/admin/students-management/reports",
};

export default async function StudentsManagementRedirectPage({ searchParams }) {
  const params = await searchParams;
  const tab = String(params?.tab || "").toLowerCase();
  redirect(TAB_TO_ROUTE[tab] || "/dashboard/admin/students-management/directory");
}
