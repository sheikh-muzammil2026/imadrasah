import MessagesClient from "@/components/dashboard/MessagesClient";
import { siteConfig } from "@/config/siteConfig";
import { fetchMessagesInitialServer } from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: siteConfig.pageMetadata.messages.title,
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
