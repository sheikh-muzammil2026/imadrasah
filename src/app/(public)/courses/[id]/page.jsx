import { notFound } from "next/navigation";
import CourseDetailsClient from "@/components/public/courses/CourseDetailsClient";
import { fetchCourseBySlugOrIdServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export default async function CourseDetailsPage({ params }) {
  const resolvedParams = await params;
  const idOrSlug = resolvedParams?.id || "";
  const course = await fetchCourseBySlugOrIdServer(idOrSlug);

  if (!course) {
    notFound();
  }

  return <CourseDetailsClient course={course} />;
}
