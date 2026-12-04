import StudentSectionLoader from "@/components/dashboard/StudentSectionLoader";

export const dynamic = "force-dynamic";

export default function StudentAssignmentsPage() {
  return <StudentSectionLoader section="assignments" />;
}
