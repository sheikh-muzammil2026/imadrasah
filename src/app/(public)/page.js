import { Suspense } from "react";
import HomePage from "@/components/public/home/homePage";
import CoursesSection from "@/components/public/home/featuredSection";
import CoursesLoadingSkeleton from "@/components/public/courses/CoursesLoadingSkeleton";
import { fetchPublishedCoursesWithMetaServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

async function LiveHomeCoursesSection() {
  const { courses, error } = await fetchPublishedCoursesWithMetaServer({ limit: 12 });
  return <CoursesSection courses={courses} fetchError={error} />;
}

export default function Page() {
  return (
    <HomePage
      coursesSection={
        <Suspense fallback={<CoursesLoadingSkeleton variant="home" />}>
          <LiveHomeCoursesSection />
        </Suspense>
      }
    />
  );
}
