import ProfileSettingsView from "./ProfileSettingsView";
import {
  getServerSessionUser,
  fetchProfileServer,
} from "@/lib/express-server";

export default async function ProfileSectionLoader({ section = "general" }) {
  const sessionUser = await getServerSessionUser();
  const initialProfile = await fetchProfileServer(sessionUser?.email);

  return (
    <ProfileSettingsView
      section={section}
      sessionUser={sessionUser}
      initialProfile={initialProfile}
    />
  );
}
