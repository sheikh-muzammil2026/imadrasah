import { notFound } from "next/navigation";
import CourseDetailsClient from "@/components/public/courses/CourseDetailsClient";
import {
  fetchCourseBySlugOrIdServer,
  fetchCourseEnrollmentsServer,
  getServerSessionUser,
} from "@/lib/express-server";

export const dynamic = "force-dynamic";

export default async function CourseDetailsPage({ params }) {
  const resolvedParams = await params;
  const idOrSlug = resolvedParams?.id || "";
  const [course, sessionUser] = await Promise.all([
    fetchCourseBySlugOrIdServer(idOrSlug),
    getServerSessionUser(),
  ]);

  if (!course) {
    notFound();
  }

  let initialEnrollment = null;
  if (sessionUser?.email) {
    const enrollments = await fetchCourseEnrollmentsServer({
      userEmail: sessionUser.email,
      courseSlug: course.slug || course._id,
      courseId: course._id,
    });
    if (Array.isArray(enrollments) && enrollments.length > 0) {
      initialEnrollment = enrollments[0];
    }
  }

  return (
    <CourseDetailsClient
      course={course}
      sessionUser={sessionUser}
      initialEnrollment={initialEnrollment}
    />
  );
}
