import { redirect } from "next/navigation";

const TAB_TO_ROUTE = {
  overview: "/dashboard/super-admin/overview",
  admins: "/dashboard/super-admin/admins",
  "audit-logs": "/dashboard/super-admin/audit-logs",
  settings: "/dashboard/super-admin/settings",
};

export default async function SuperAdminRedirectPage({ searchParams }) {
  const params = await searchParams;
  const tab = String(params?.tab || "").toLowerCase();
  redirect(TAB_TO_ROUTE[tab] || "/dashboard/super-admin/overview");
}
