import TeacherDashboardClient from "@/components/dashboard/TeacherDashboardClient";
import {
  fetchManagedCoursesServer,
  fetchPublishedCoursesServer,
  getServerSessionUser,
} from "@/lib/express-server";

export default async function TeacherSectionLoader({ section = "overview" }) {
  const sessionUser = await getServerSessionUser();

  const [managed, publishedCourses] = await Promise.all([
    fetchManagedCoursesServer({ user: sessionUser }),
    fetchPublishedCoursesServer(),
  ]);

  return (
    <TeacherDashboardClient
      teacherCourses={managed.courses || []}
      publishedCourses={publishedCourses}
      sessionUser={sessionUser}
      section={section}
    />
  );
}
