import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getUsersCollection, getContactPermissionsCollection } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-helper";

export const dynamic = "force-dynamic";

/**
 * GET /api/messages/admin/permissions
 * Super Admin Endpoint: List all approved contact permissions + active users list
 */
export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    if (!user || user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "অ্যাক্সেস অস্বীকৃত: শুধুমাত্র সুপার অ্যাডমিন অনুমোদিত।" },
        { status: 403 }
      );
    }

    const permissionsCollection = getContactPermissionsCollection();
    const usersCollection = getUsersCollection();

    const [allPerms, allUsers] = await Promise.all([
      permissionsCollection.find({}).sort({ createdAt: -1 }).toArray(),
      usersCollection
        .find(
          { status: { $ne: "suspended" } },
          { projection: { password: 0, resetToken: 0 } }
        )
        .sort({ name: 1 })
        .toArray(),
    ]);

    const userMap = new Map();
    allUsers.forEach((u) => {
      userMap.set(u._id.toString(), {
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        role: u.role || "student",
        image: u.image || null,
        studentId: u.studentId || null,
        teacherId: u.teacherId || null,
      });
    });

    const enrichedPerms = allPerms.map((p) => ({
      id: p._id.toString(),
      userA: userMap.get(String(p.userAId)) || { id: p.userAId, name: "অজানা ব্যবহারকারী", role: "user" },
      userB: userMap.get(String(p.userBId)) || { id: p.userBId, name: "অজানা ব্যবহারকারী", role: "user" },
      approvedBy: p.approvedBy,
      approvedByEmail: p.approvedByEmail || null,
      createdAt: p.createdAt,
    }));

    return NextResponse.json({
      success: true,
      permissions: enrichedPerms,
      users: Array.from(userMap.values()),
    });
  } catch (error) {
    console.error("GET /api/messages/admin/permissions error:", error);
    return NextResponse.json(
      { success: false, message: "অনুমতি তালিকা লোড করতে ব্যর্থ হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}

/**
 * POST /api/messages/admin/permissions
 * Super Admin Endpoint: Grant 1-to-1 messaging permission between User A and User B
 */
export async function POST(request) {
  try {
    const user = await getAuthUser(request);
    if (!user || user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "অ্যাক্সেস অস্বীকৃত: শুধুমাত্র সুপার অ্যাডমিন অনুমোদিত।" },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { userAId, userBId } = body || {};

    if (!userAId || !userBId) {
      return NextResponse.json(
        { success: false, message: "উভয় ব্যবহারকারীর আইডি প্রদান করা আবশ্যক।" },
        { status: 400 }
      );
    }

    if (String(userAId) === String(userBId)) {
      return NextResponse.json(
        { success: false, message: "একই ব্যবহারকারীর মধ্যে অনুমতি প্রদান প্রযোজ্য নয়।" },
        { status: 400 }
      );
    }

    const [minId, maxId] = [String(userAId), String(userBId)].sort();
    const pairKey = `${minId}_${maxId}`;

    const permissionsCollection = getContactPermissionsCollection();
    const existing = await permissionsCollection.findOne({ pairKey });

    if (existing) {
      return NextResponse.json(
        { success: false, message: "এই ব্যবহারকারীদ্বয়ের মধ্যে ইতিমধ্যেই বার্তা প্রেরণের অনুমতি রয়েছে।" },
        { status: 409 }
      );
    }

    const usersCollection = getUsersCollection();
    const [userA, userB] = await Promise.all([
      usersCollection.findOne({
        _id: ObjectId.isValid(minId) ? new ObjectId(minId) : minId,
      }),
      usersCollection.findOne({
        _id: ObjectId.isValid(maxId) ? new ObjectId(maxId) : maxId,
      }),
    ]);

    if (!userA || !userB) {
      return NextResponse.json(
        { success: false, message: "এক বা একাধিক ব্যবহারকারী খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    const newPerm = {
      userAId: minId,
      userBId: maxId,
      pairKey,
      approvedBy: user.id,
      approvedByEmail: user.email,
      createdAt: new Date(),
    };

    const result = await permissionsCollection.insertOne(newPerm);
    newPerm._id = result.insertedId;

    return NextResponse.json(
      {
        success: true,
        message: `${userA.name} এবং ${userB.name}-এর মধ্যে বার্তা প্রেরণের অনুমতি সফলভাবে অনুমোদিত হয়েছে।`,
        permission: {
          id: newPerm._id.toString(),
          userA: {
            id: userA._id.toString(),
            name: userA.name,
            email: userA.email,
            role: userA.role,
          },
          userB: {
            id: userB._id.toString(),
            name: userB.name,
            email: userB.email,
            role: userB.role,
          },
          approvedBy: newPerm.approvedBy,
          createdAt: newPerm.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/messages/admin/permissions error:", error);
    return NextResponse.json(
      { success: false, message: "অনুমতি প্রদান করতে ব্যর্থ হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}
