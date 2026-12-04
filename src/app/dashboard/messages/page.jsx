import MessagesClient from "@/components/dashboard/MessagesClient";
import { fetchMessagesInitialServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "বার্তা ও যোগাযোগ | কুরআন কানন",
};

export default async function MessagesPage() {
  const {
    sessionUser,
    conversations,
    contacts,
    permissions,
    allUsers,
  } = await fetchMessagesInitialServer();

  return (
    <MessagesClient
      sessionUser={sessionUser}
      initialConversations={conversations}
      initialContacts={contacts}
      initialPermissions={permissions}
      initialAllUsers={allUsers}
    />
  );
}
