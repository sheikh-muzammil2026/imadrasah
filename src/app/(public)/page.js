import HomePage from "@/components/public/home/homePage";
import { fetchPublishedCoursesServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export default async function Page() {
  const publishedCourses = await fetchPublishedCoursesServer({ limit: 12 });
  return <HomePage courses={publishedCourses} />;
}
