import PublicCoursesClient from "@/components/public/courses/PublicCoursesClient";
import { fetchPublishedCoursesServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export default async function CoursesPage() {
  const publishedCourses = await fetchPublishedCoursesServer();
  return <PublicCoursesClient courses={publishedCourses} />;
}
