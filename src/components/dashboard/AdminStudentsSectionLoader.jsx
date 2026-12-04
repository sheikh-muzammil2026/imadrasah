import StudentsManagementView from "./StudentsManagementView";
import {
  fetchUsersServer,
  fetchCourseEnrollmentsServer,
  fetchStudentAttendanceServer,
  fetchMonthlyReportsServer,
  fetchTeacherStudentAssignmentsServer,
  fetchPublishedCoursesServer,
} from "@/lib/express-server";

export default async function AdminStudentsSectionLoader({ section = "directory" }) {
  const isBatches = section === "batches";

  const [
    initialStudents,
    initialEnrollments,
    initialAttendance,
    initialReports,
    initialTeachers,
    initialAssignments,
    initialCourses,
  ] = await Promise.all([
    fetchUsersServer({ role: "student" }),
    fetchCourseEnrollmentsServer(),
    fetchStudentAttendanceServer(),
    fetchMonthlyReportsServer(),
    isBatches ? fetchUsersServer({ role: "teacher" }) : Promise.resolve([]),
    isBatches ? fetchTeacherStudentAssignmentsServer() : Promise.resolve([]),
    isBatches ? fetchPublishedCoursesServer() : Promise.resolve([]),
  ]);

  return (
    <StudentsManagementView
      section={section}
      initialStudents={initialStudents}
      initialEnrollments={initialEnrollments}
      initialAttendance={initialAttendance}
      initialReports={initialReports}
      initialTeachers={initialTeachers}
      initialAssignments={initialAssignments}
      initialCourses={initialCourses}
    />
  );
}
