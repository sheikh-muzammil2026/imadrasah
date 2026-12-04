import { redirect } from "next/navigation";

const TAB_TO_ROUTE = {
  general: "/dashboard/profile/general",
  security: "/dashboard/profile/security",
  email: "/dashboard/profile/email",
};

export default async function ProfileRedirectPage({ searchParams }) {
  const params = await searchParams;
  const tab = String(params?.tab || "").toLowerCase();
  redirect(TAB_TO_ROUTE[tab] || "/dashboard/profile/general");
}
