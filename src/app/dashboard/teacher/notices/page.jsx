import RoleNoticeBoardClient from "@/components/dashboard/RoleNoticeBoardClient";
import { siteConfig } from "@/config/siteConfig";
import { fetchNoticesServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: siteConfig.pageMetadata.teacherNotices.title,
};

export default async function TeacherNoticesPage() {
  const initialNotices = await fetchNoticesServer();
  return <RoleNoticeBoardClient role="teacher" initialNotices={initialNotices} />;
}
