import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getUsersCollection, getContactPermissionsCollection } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-helper";

export const dynamic = "force-dynamic";

/**
 * GET /api/messages/contacts
 * Returns list of approved contacts for the authenticated user.
 * - Super Admin sees all active users except self.
 * - Non-Super Admin users see ONLY users explicitly approved in `contact_permissions`.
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

    const { searchParams } = new URL(request.url);
    const role = searchParams.get("role");
    const search = searchParams.get("search");

    const usersCollection = getUsersCollection();

    // 1. If Super Admin: Can view all active users except self
    if (user.role === "super_admin") {
      const query = {
        _id: { $ne: ObjectId.isValid(user.id) ? new ObjectId(user.id) : user.id },
        status: { $nin: ["inactive", "suspended"] },
      };

      if (role && role !== "all") {
        query.role = role;
      }

      if (search) {
        query.$or = [
          { name: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { studentId: { $regex: search, $options: "i" } },
          { teacherId: { $regex: search, $options: "i" } },
        ];
      }

      const users = await usersCollection
        .find(query, { projection: { password: 0 } })
        .sort({ name: 1 })
        .toArray();

      const contacts = users.map((u) => {
        const isOnline = Boolean(u.lastActiveAt && (Date.now() - new Date(u.lastActiveAt).getTime() < 90000));
        return {
          id: u._id.toString(),
          name: u.name,
          email: u.email,
          role: u.role || "student",
          image: u.image || null,
          studentId: u.studentId || null,
          teacherId: u.teacherId || null,
          designation: u.designation || null,
          lastActiveAt: u.lastActiveAt || null,
          isOnline,
        };
      });

      return NextResponse.json({ success: true, contacts });
    }

    // 2. Non-Super Admin: Query contact_permissions for caller
    const permissionsCollection = getContactPermissionsCollection();
    const approvedPerms = await permissionsCollection
      .find({
        $or: [{ userAId: user.id }, { userBId: user.id }],
      })
      .toArray();

    // Default Empty Contact List if no permission granted by Super Admin
    if (!approvedPerms || approvedPerms.length === 0) {
      return NextResponse.json({ success: true, contacts: [] });
    }

    const approvedUserIds = approvedPerms.map((p) =>
      p.userAId === user.id ? p.userBId : p.userAId
    );

    const objectIds = approvedUserIds
      .filter((id) => ObjectId.isValid(id))
      .map((id) => new ObjectId(id));
    const stringIds = approvedUserIds;

    const query = {
      $or: [{ _id: { $in: objectIds } }, { id: { $in: stringIds } }],
      status: { $nin: ["inactive", "suspended"] },
    };

    if (role && role !== "all") {
      query.role = role;
    }

    if (search) {
      query.$and = [
        {
          $or: [
            { name: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
            { studentId: { $regex: search, $options: "i" } },
            { teacherId: { $regex: search, $options: "i" } },
          ],
        },
      ];
    }

    const users = await usersCollection
      .find(query, { projection: { password: 0 } })
      .sort({ name: 1 })
      .toArray();

    const contacts = users.map((u) => {
      const isOnline = Boolean(u.lastActiveAt && (Date.now() - new Date(u.lastActiveAt).getTime() < 90000));
      return {
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        role: u.role || "student",
        image: u.image || null,
        studentId: u.studentId || null,
        teacherId: u.teacherId || null,
        designation: u.designation || null,
        lastActiveAt: u.lastActiveAt || null,
        isOnline,
      };
    });

    return NextResponse.json({ success: true, contacts });
  } catch (error) {
    console.error("GET /api/messages/contacts error:", error);
    return NextResponse.json(
      { success: false, message: "যোগাযোগ তালিকা লোড করতে ব্যর্থ হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}
