import StudentDashboardView from "./StudentDashboardView";
import {
  getServerSessionUser,
  fetchCourseEnrollmentsServer,
  fetchTeacherStudentAssignmentsServer,
  fetchMonthlyReportsServer,
  fetchPublishedCoursesServer,
} from "@/lib/express-server";

export default async function StudentSectionLoader({ section = "overview" }) {
  const sessionUser = await getServerSessionUser();
  const email = sessionUser?.email || "";

  const [
    initialEnrollments,
    initialTeacherAssignments,
    initialMonthlyReports,
    initialPublishedCourses,
  ] = await Promise.all([
    email ? fetchCourseEnrollmentsServer({ userEmail: email }) : Promise.resolve([]),
    fetchTeacherStudentAssignmentsServer(),
    email ? fetchMonthlyReportsServer({ studentEmail: email }) : Promise.resolve([]),
    fetchPublishedCoursesServer(),
  ]);

  return (
    <StudentDashboardView
      section={section}
      sessionUser={sessionUser}
      initialEnrollments={initialEnrollments}
      initialTeacherAssignments={initialTeacherAssignments}
      initialMonthlyReports={initialMonthlyReports}
      initialPublishedCourses={initialPublishedCourses}
    />
  );
}
