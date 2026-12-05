import RoleNoticeBoardClient from "@/components/dashboard/RoleNoticeBoardClient";
import { siteConfig } from "@/config/siteConfig";
import { fetchNoticesServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: siteConfig.pageMetadata.studentNotices.title,
};

export default async function StudentNoticesPage() {
  const initialNotices = await fetchNoticesServer();
  return <RoleNoticeBoardClient role="student" initialNotices={initialNotices} />;
}
