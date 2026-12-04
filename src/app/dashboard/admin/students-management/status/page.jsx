import StudentStatusManager from "@/components/dashboard/StudentStatusManager";
import { fetchUsersServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "শিক্ষার্থী সক্রিয়/নিষ্ক্রিয় ব্যবস্থাপনা | কুরআন কানন",
};

export default async function StudentStatusPage() {
  const initialStudents = await fetchUsersServer({
    role: "student",
    includeInactive: "true",
  });
  return <StudentStatusManager initialStudents={initialStudents} />;
}
