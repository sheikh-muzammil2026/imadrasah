import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import {
  getUsersCollection,
  getConversationsCollection,
  getMessagesCollection,
  getContactPermissionsCollection,
  initMessagesTTLIndex,
} from "@/lib/db";
import { getAuthUser } from "@/lib/auth-helper";

export const dynamic = "force-dynamic";

/**
 * Check if two users have contact permission
 */
async function hasContactPermission(user1Id, user2Id, user1Role, user2Role) {
  if (user1Role === "super_admin" || user2Role === "super_admin") {
    return true;
  }
  const [minId, maxId] = [String(user1Id), String(user2Id)].sort();
  const pairKey = `${minId}_${maxId}`;
  const permissionsCollection = getContactPermissionsCollection();
  const perm = await permissionsCollection.findOne({ pairKey });
  return Boolean(perm);
}

/**
 * GET /api/messages/:conversationId
 * Fetches messages and resets unread count for caller
 */
export async function GET(request, { params }) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "অননুমোদিত অনুরোধ। অনুগ্রহ করে লগইন করুন।" },
        { status: 401 }
      );
    }

    const { conversationId } = await params;
    if (!conversationId) {
      return NextResponse.json(
        { success: false, message: "কথোপকথন আইডি আবশ্যক।" },
        { status: 400 }
      );
    }

    const conversationsCollection = getConversationsCollection();
    const messagesCollection = getMessagesCollection();

    const convQuery = ObjectId.isValid(conversationId)
      ? { _id: new ObjectId(conversationId) }
      : { id: conversationId };

    const conv = await conversationsCollection.findOne(convQuery);
    if (!conv) {
      return NextResponse.json(
        { success: false, message: "কথোপকথন খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    if (!conv.participantIds || !conv.participantIds.includes(user.id)) {
      return NextResponse.json(
        { success: false, message: "এই কথোপকথনে প্রবেশের অনুমতি আপনার নেই।" },
        { status: 403 }
      );
    }

    await initMessagesTTLIndex();

    // Fetch messages (7-day cutoff safety filter)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const msgs = await messagesCollection
      .find({
        $or: [
          { conversationId: conv._id },
          { conversationId: conv._id.toString() },
          { conversationId: String(conversationId) },
        ],
        createdAt: { $gte: sevenDaysAgo },
      })
      .sort({ createdAt: 1 })
      .toArray();

    // Reset unread count for caller
    await conversationsCollection.updateOne(
      { _id: conv._id },
      { $set: { [`unreadCounts.${user.id}`]: 0 } }
    );

    // Mark messages as read by caller
    await messagesCollection.updateMany(
      {
        conversationId: conv._id,
        recipientId: user.id,
        isRead: false,
      },
      {
        $set: { isRead: true },
        $addToSet: { readBy: user.id },
      }
    );

    const formattedMessages = msgs.map((m) => ({
      id: m._id.toString(),
      conversationId: m.conversationId?.toString(),
      senderId: m.senderId,
      senderName: m.senderName,
      senderRole: m.senderRole,
      senderImage: m.senderImage || null,
      recipientId: m.recipientId,
      text: m.text,
      attachment: m.attachment || null,
      isRead: m.isRead,
      createdAt: m.createdAt,
    }));

    const otherParticipant = (conv.participants || []).find(
      (p) => String(p.userId) !== String(user.id)
    );

    return NextResponse.json({
      success: true,
      messages: formattedMessages,
      conversation: {
        id: conv._id.toString(),
        type: conv.type,
        participantIds: conv.participantIds,
        recipient: otherParticipant || null,
      },
    });
  } catch (error) {
    console.error("GET /api/messages/:conversationId error:", error);
    return NextResponse.json(
      { success: false, message: "বার্তা লোড করতে ব্যর্থ হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}

/**
 * POST /api/messages/:conversationId
 * Sends a message in the thread + increments recipient unread count.
 */
export async function POST(request, { params }) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "অননুমোদিত অনুরোধ। অনুগ্রহ করে লগইন করুন।" },
        { status: 401 }
      );
    }

    const { conversationId } = await params;
    const body = await request.json().catch(() => ({}));
    const { text, attachment } = body || {};

    if (!text && !attachment) {
      return NextResponse.json(
        { success: false, message: "বার্তার টেক্সট বা ফাইল সংযুক্তি আবশ্যক।" },
        { status: 400 }
      );
    }

    const conversationsCollection = getConversationsCollection();
    const messagesCollection = getMessagesCollection();
    const usersCollection = getUsersCollection();

    const convQuery = ObjectId.isValid(conversationId)
      ? { _id: new ObjectId(conversationId) }
      : { id: conversationId };

    const conv = await conversationsCollection.findOne(convQuery);
    if (!conv) {
      return NextResponse.json(
        { success: false, message: "কথোপকথন খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    if (!conv.participantIds || !conv.participantIds.includes(user.id)) {
      return NextResponse.json(
        { success: false, message: "এই কথোপকথনে বার্তা প্রেরণের অনুমতি আপনার নেই।" },
        { status: 403 }
      );
    }

    await initMessagesTTLIndex();

    // Determine recipient
    const recipientId = conv.participantIds.find((id) => String(id) !== String(user.id));
    if (!recipientId) {
      return NextResponse.json(
        { success: false, message: "প্রাপক নির্ধারণ করা যায়নি।" },
        { status: 400 }
      );
    }

    const recipientUser = await usersCollection.findOne({
      _id: ObjectId.isValid(recipientId) ? new ObjectId(recipientId) : recipientId,
    });

    // Enforce Contact Permission check
    const isAllowed = await hasContactPermission(
      user.id,
      recipientId,
      user.role,
      recipientUser ? recipientUser.role : "student"
    );

    if (!isAllowed) {
      return NextResponse.json(
        {
          success: false,
          message: "বার্তা প্রেরণের অনুমতি নেই। সুপার অ্যাডমিনের পূর্বানুমোদন আবশ্যক।",
        },
        { status: 403 }
      );
    }

    const newMessage = {
      conversationId: conv._id,
      senderId: user.id,
      senderName: user.name,
      senderRole: user.role,
      senderImage: user.image || null,
      recipientId: String(recipientId),
      text: text ? String(text).trim() : "",
      attachment: attachment || null,
      readBy: [user.id],
      isRead: false,
      createdAt: new Date(),
    };

    const insertRes = await messagesCollection.insertOne(newMessage);
    newMessage._id = insertRes.insertedId;

    // Update conversation metadata
    const snippet = newMessage.text || (attachment ? "সংযুক্ত ফাইল" : "বার্তা");
    await conversationsCollection.updateOne(
      { _id: conv._id },
      {
        $set: {
          lastMessage: {
            text: snippet,
            senderId: user.id,
            senderName: user.name,
            createdAt: newMessage.createdAt,
            attachmentUrl: attachment?.url || null,
          },
          updatedAt: new Date(),
        },
        $inc: {
          [`unreadCounts.${recipientId}`]: 1,
        },
      }
    );

    return NextResponse.json(
      {
        success: true,
        message: {
          id: newMessage._id.toString(),
          conversationId: conv._id.toString(),
          senderId: newMessage.senderId,
          senderName: newMessage.senderName,
          senderRole: newMessage.senderRole,
          senderImage: newMessage.senderImage,
          recipientId: newMessage.recipientId,
          text: newMessage.text,
          attachment: newMessage.attachment,
          isRead: false,
          createdAt: newMessage.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/messages/:conversationId error:", error);
    return NextResponse.json(
      { success: false, message: "বার্তা পাঠাতে ব্যর্থ হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/messages/:conversationId
 * Manually clears all chat history for this conversation
 */
export async function DELETE(request, { params }) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "অননুমোদিত অনুরোধ। অনুগ্রহ করে লগইন করুন।" },
        { status: 401 }
      );
    }

    const { conversationId } = await params;
    if (!conversationId) {
      return NextResponse.json(
        { success: false, message: "কথোপকথন আইডি আবশ্যক।" },
        { status: 400 }
      );
    }

    const conversationsCollection = getConversationsCollection();
    const messagesCollection = getMessagesCollection();

    const convQuery = ObjectId.isValid(conversationId)
      ? { _id: new ObjectId(conversationId) }
      : { id: conversationId };

    const conv = await conversationsCollection.findOne(convQuery);
    if (!conv) {
      return NextResponse.json(
        { success: false, message: "কথোপকথন খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    if (!conv.participantIds || !conv.participantIds.includes(user.id)) {
      return NextResponse.json(
        { success: false, message: "এই কথোপকথনের চ্যাট হিস্ট্রি মুছে ফেলার অনুমতি নেই।" },
        { status: 403 }
      );
    }

    // Delete all messages belonging to this conversation
    await messagesCollection.deleteMany({
      $or: [
        { conversationId: conv._id },
        { conversationId: conv._id.toString() },
        { conversationId: String(conversationId) },
      ],
    });

    // Reset lastMessage and unread counts in conversation
    const resetUnread = {};
    (conv.participantIds || []).forEach((pid) => {
      resetUnread[`unreadCounts.${pid}`] = 0;
    });

    await conversationsCollection.updateOne(
      { _id: conv._id },
      {
        $set: {
          lastMessage: null,
          ...resetUnread,
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json({
      success: true,
      message: "কথোপকথনের সকল চ্যাট হিস্ট্রি সফলভাবে মুছে ফেলা হয়েছে।",
    });
  } catch (error) {
    console.error("DELETE /api/messages/:conversationId error:", error);
    return NextResponse.json(
      { success: false, message: "চ্যাট হিস্ট্রি মুছতে সমস্যা হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/messages/:conversationId
 * Handles reaction toggles on a message: { messageId, emoji }
 */
export async function PATCH(request, { params }) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "অননুমোদিত অনুরোধ। অনুগ্রহ করে লগইন করুন।" },
        { status: 401 }
      );
    }

    const { conversationId } = await params;
    const body = await request.json().catch(() => ({}));
    const { messageId, emoji } = body;

    if (!messageId || !emoji) {
      return NextResponse.json(
        { success: false, message: "মেসেজ আইডি এবং ইমোজি আবশ্যক।" },
        { status: 400 }
      );
    }

    const messagesCollection = getMessagesCollection();
    const msgQuery = ObjectId.isValid(messageId)
      ? { _id: new ObjectId(messageId) }
      : { id: messageId };

    const message = await messagesCollection.findOne(msgQuery);
    if (!message) {
      return NextResponse.json(
        { success: false, message: "মেসেজটি খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    const currentUserId = String(user.id || user._id);
    const existingReactions = Array.isArray(message.reactions) ? [...message.reactions] : [];

    const existingIndex = existingReactions.findIndex(
      (r) => String(r.userId) === currentUserId
    );

    let updatedReactions;
    if (existingIndex > -1) {
      if (existingReactions[existingIndex].emoji === emoji) {
        // Same emoji -> remove reaction (toggle off)
        updatedReactions = existingReactions.filter((_, idx) => idx !== existingIndex);
      } else {
        // Different emoji -> update to new emoji
        updatedReactions = existingReactions.map((r, idx) =>
          idx === existingIndex
            ? { ...r, emoji, updatedAt: new Date() }
            : r
        );
      }
    } else {
      // New reaction
      updatedReactions = [
        ...existingReactions,
        {
          userId: currentUserId,
          userName: user.name || "ব্যবহারকারী",
          emoji,
          createdAt: new Date(),
        },
      ];
    }

    await messagesCollection.updateOne(
      { _id: message._id },
      { $set: { reactions: updatedReactions } }
    );

    return NextResponse.json({
      success: true,
      messageId: message._id.toString(),
      reactions: updatedReactions,
    });
  } catch (error) {
    console.error("PATCH /api/messages/:conversationId error:", error);
    return NextResponse.json(
      { success: false, message: "রিঅ্যাকশন আপডেট করতে সমস্যা হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}
