import { redirect } from "next/navigation";

export default function TeacherApplicationsLegacyRedirectPage() {
  redirect("/dashboard/admin/teachers-management/applications");
}
