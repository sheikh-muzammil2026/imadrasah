import { redirect } from "next/navigation";

const TAB_TO_ROUTE = {
  teachers: "/dashboard/admin/teachers-management/directory",
  directory: "/dashboard/admin/teachers-management/directory",
  applications: "/dashboard/admin/teachers-management/applications",
  attendance: "/dashboard/admin/teachers-management/attendance",
  leaves: "/dashboard/admin/teachers-management/leaves",
};

export default async function TeachersManagementRedirectPage({ searchParams }) {
  const params = await searchParams;
  const tab = String(params?.tab || "").toLowerCase();
  redirect(TAB_TO_ROUTE[tab] || "/dashboard/admin/teachers-management/directory");
}
