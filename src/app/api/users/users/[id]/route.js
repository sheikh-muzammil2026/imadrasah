import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { expressFetch } from "@/lib/express-server";
import {
  getUsersCollection,
  getCourseEnrollmentsCollection,
} from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * GET /api/users/users/[id]
 * Returns the complete MongoDB user document (excluding passwords),
 * merged with all matching course_enrollments and any teacher_student_assignments.
 */
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json(
        { success: false, message: "ব্যবহারকারী আইডি আবশ্যক।" },
        { status: 400 }
      );
    }

    const usersCollection = getUsersCollection();
    const query = ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id };

    const user = await usersCollection.findOne(query, {
      projection: { password: 0, passwordHash: 0 },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "শিক্ষার্থীর তথ্য পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    const userIdStr = String(user._id);
    const userEmail = user.email ? String(user.email).toLowerCase().trim() : "";

    // Fetch all course enrollment records for this student
    const enrollmentsCollection = getCourseEnrollmentsCollection();
    const enrollOr = [{ userId: userIdStr }];
    if (ObjectId.isValid(userIdStr)) {
      enrollOr.push({ userId: new ObjectId(userIdStr) });
    }
    if (userEmail) {
      enrollOr.push({ userEmail });
      enrollOr.push({
        userEmail: {
          $regex: `^${userEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
          $options: "i",
        },
      });
    }

    const rawEnrollments = await enrollmentsCollection
      .find({ $or: enrollOr })
      .sort({ appliedAt: -1, createdAt: -1 })
      .toArray();

    const enrollments = rawEnrollments.map((doc) => ({
      ...doc,
      _id: String(doc._id),
    }));

    // Fetch any teacher-student batch or 1-to-1 assignments if collection has records
    let assignments = [];
    try {
      const assignmentsCollection = usersCollection.s.db.collection("teacher_student_assignments");
      const rawAssignments = await assignmentsCollection
        .find({
          status: { $ne: "deleted" },
          studentIds: userIdStr,
        })
        .sort({ createdAt: -1 })
        .toArray();

      assignments = rawAssignments.map((doc) => ({
        ...doc,
        _id: String(doc._id),
      }));
    } catch (assignErr) {
      console.error("Optional assignment lookup error:", assignErr);
    }

    return NextResponse.json({
      success: true,
      user: {
        ...user,
        _id: userIdStr,
      },
      enrollments,
      assignments,
    });
  } catch (error) {
    console.error("GET /api/users/users/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "শিক্ষার্থীর প্রোফাইল লোড করতে ত্রুটি হয়েছে।" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/users/users/[id]
 * Proxies permanent user deletion to the Express backend (`DELETE /api/users/users/:id`)
 * so Express enforces self-deletion protection, Super Admin hierarchy, and audit logging.
 */
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json(
        { success: false, message: "ব্যবহারকারী আইডি আবশ্যক।" },
        { status: 400 }
      );
    }

    const forwardHeaders = {};
    const xUserId = request.headers.get("x-user-id");
    const xUserRole = request.headers.get("x-user-role");
    const xUserEmail = request.headers.get("x-user-email");

    if (xUserId) forwardHeaders["x-user-id"] = xUserId;
    if (xUserRole) forwardHeaders["x-user-role"] = xUserRole;
    if (xUserEmail) forwardHeaders["x-user-email"] = xUserEmail;

    const result = await expressFetch(`/api/users/users/${encodeURIComponent(id)}`, {
      method: "DELETE",
      auth: true,
      headers: forwardHeaders,
    });

    return NextResponse.json(
      result.data || {
        success: false,
        message: result.error || "ব্যবহারকারী মুছে ফেলা যায়নি।",
      },
      { status: result.status || (result.ok ? 200 : 500) }
    );
  } catch (error) {
    console.error("DELETE /api/users/users/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "ব্যবহারকারী মুছে ফেলতে অভ্যন্তরীণ ত্রুটি হয়েছে।" },
      { status: 500 }
    );
  }
}
