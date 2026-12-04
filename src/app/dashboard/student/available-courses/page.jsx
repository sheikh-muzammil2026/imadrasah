import StudentSectionLoader from "@/components/dashboard/StudentSectionLoader";

export const dynamic = "force-dynamic";

export default function StudentAvailableCoursesPage() {
  return <StudentSectionLoader section="available-courses" />;
}
