import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import {
  getUsersCollection,
  getConversationsCollection,
  getContactPermissionsCollection,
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
 * GET /api/messages/conversations
 * Lists all active conversation threads for current user + total unread count
 */
export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "অননুমোদিত অনুরোধ। অনুগ্রহ করে লগইন করুন।" },
        { status: 401 }
      );
    }

    const usersCollection = getUsersCollection();
    // Heartbeat update caller's lastActiveAt
    await usersCollection.updateOne(
      { _id: ObjectId.isValid(user.id) ? new ObjectId(user.id) : user.id },
      { $set: { lastActiveAt: new Date() } }
    ).catch(() => {});

    const conversationsCollection = getConversationsCollection();
    const threads = await conversationsCollection
      .find({ participantIds: user.id })
      .sort({ updatedAt: -1 })
      .toArray();

    // Collect recipient user IDs to fetch real-time online status
    const recipientUserIds = threads.map((c) => {
      const other = (c.participants || []).find((p) => String(p.userId) !== String(user.id));
      return other?.userId ? String(other.userId) : null;
    }).filter(Boolean);

    const recipientObjectIds = recipientUserIds.filter((id) => ObjectId.isValid(id)).map((id) => new ObjectId(id));
    const activeUsersList = await usersCollection.find(
      { $or: [{ _id: { $in: recipientObjectIds } }, { id: { $in: recipientUserIds } }] },
      { projection: { _id: 1, id: 1, lastActiveAt: 1 } }
    ).toArray().catch(() => []);

    const userActivityMap = {};
    activeUsersList.forEach((u) => {
      if (u._id) userActivityMap[u._id.toString()] = u.lastActiveAt;
      if (u.id) userActivityMap[String(u.id)] = u.lastActiveAt;
    });

    let totalUnread = 0;
    const conversations = threads.map((c) => {
      const unread = c.unreadCounts?.[user.id] || 0;
      totalUnread += unread;

      const otherParticipant = (c.participants || []).find(
        (p) => String(p.userId) !== String(user.id)
      ) || {
        name: "ব্যবহারকারী",
        role: "user",
        image: null,
      };

      const otherUserIdStr = String(otherParticipant.userId || "");
      const otherLastActive = userActivityMap[otherUserIdStr] || otherParticipant.lastActiveAt || null;
      const isOnline = Boolean(otherLastActive && (Date.now() - new Date(otherLastActive).getTime() < 90000));

      return {
        id: c._id.toString(),
        type: c.type || "direct",
        participantIds: c.participantIds,
        participants: c.participants,
        recipient: {
          ...otherParticipant,
          lastActiveAt: otherLastActive,
          isOnline,
        },
        lastMessage: c.lastMessage || null,
        unreadCount: unread,
        updatedAt: c.updatedAt || c.createdAt,
      };
    });

    return NextResponse.json({
      success: true,
      conversations,
      totalUnread,
    });
  } catch (error) {
    console.error("GET /api/messages/conversations error:", error);
    return NextResponse.json(
      { success: false, message: "কথোপকথন তালিকা লোড করতে ব্যর্থ হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}

/**
 * POST /api/messages/conversations
 * Finds or creates a 1-to-1 direct conversation thread between caller and recipient.
 */
export async function POST(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "অননুমোদিত অনুরোধ। অনুগ্রহ করে লগইন করুন।" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { recipientId } = body || {};

    if (!recipientId) {
      return NextResponse.json(
        { success: false, message: "প্রাপকের আইডি প্রদান করা আবশ্যক।" },
        { status: 400 }
      );
    }

    if (String(recipientId) === String(user.id)) {
      return NextResponse.json(
        { success: false, message: "নিজের সাথে কথোপকথন তৈরি করা সম্ভব নয়।" },
        { status: 400 }
      );
    }

    const usersCollection = getUsersCollection();
    const recipientUser = await usersCollection.findOne({
      _id: ObjectId.isValid(recipientId) ? new ObjectId(recipientId) : recipientId,
    });

    if (!recipientUser) {
      return NextResponse.json(
        { success: false, message: "প্রাপক ব্যবহারকারী খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    // Verify Contact Permission
    const isAllowed = await hasContactPermission(
      user.id,
      recipientId,
      user.role,
      recipientUser.role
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

    const conversationsCollection = getConversationsCollection();

    // Check if conversation already exists
    const existing = await conversationsCollection.findOne({
      participantIds: { $all: [user.id, String(recipientId)] },
    });

    if (existing) {
      const otherParticipant = (existing.participants || []).find(
        (p) => String(p.userId) !== String(user.id)
      ) || {
        name: recipientUser.name,
        role: recipientUser.role,
        image: recipientUser.image,
      };

      return NextResponse.json({
        success: true,
        conversation: {
          id: existing._id.toString(),
          type: existing.type || "direct",
          participantIds: existing.participantIds,
          participants: existing.participants,
          recipient: otherParticipant,
          lastMessage: existing.lastMessage || null,
          unreadCount: existing.unreadCounts?.[user.id] || 0,
          updatedAt: existing.updatedAt || existing.createdAt,
        },
      });
    }

    // Create new conversation
    const newConv = {
      type: "direct",
      participantIds: [user.id, String(recipientId)],
      participants: [
        {
          userId: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          image: user.image || null,
        },
        {
          userId: recipientUser._id.toString(),
          name: recipientUser.name,
          email: recipientUser.email,
          role: recipientUser.role || "student",
          image: recipientUser.image || null,
        },
      ],
      lastMessage: null,
      unreadCounts: {
        [user.id]: 0,
        [recipientUser._id.toString()]: 0,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const insertRes = await conversationsCollection.insertOne(newConv);
    newConv._id = insertRes.insertedId;

    return NextResponse.json(
      {
        success: true,
        conversation: {
          id: newConv._id.toString(),
          type: newConv.type,
          participantIds: newConv.participantIds,
          participants: newConv.participants,
          recipient: {
            userId: recipientUser._id.toString(),
            name: recipientUser.name,
            email: recipientUser.email,
            role: recipientUser.role || "student",
            image: recipientUser.image || null,
          },
          lastMessage: null,
          unreadCount: 0,
          updatedAt: newConv.updatedAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/messages/conversations error:", error);
    return NextResponse.json(
      { success: false, message: "কথোপকথন শুরু করতে ব্যর্থ হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}
