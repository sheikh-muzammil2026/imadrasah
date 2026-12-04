import { Suspense } from "react";
import PublicCoursesClient from "@/components/public/courses/PublicCoursesClient";
import CoursesLoadingSkeleton from "@/components/public/courses/CoursesLoadingSkeleton";
import { fetchPublishedCoursesWithMetaServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

async function LiveCoursesLoader() {
  const { courses, error } = await fetchPublishedCoursesWithMetaServer();
  return <PublicCoursesClient courses={courses} fetchError={error} />;
}

export default function CoursesPage() {
  return (
    <Suspense fallback={<CoursesLoadingSkeleton variant="page" />}>
      <LiveCoursesLoader />
    </Suspense>
  );
}
