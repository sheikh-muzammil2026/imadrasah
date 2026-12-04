import { redirect } from "next/navigation";

export default function StudentDashboardRedirectPage() {
  redirect("/dashboard/student/overview");
}
