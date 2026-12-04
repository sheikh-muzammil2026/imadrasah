import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import {
  getTeacherStudentAssignmentsCollection,
  getUsersCollection,
} from "@/lib/db";
import { getAuthUser } from "@/lib/auth-helper";
import {
  grantManyAssignmentMessaging,
  revokeAssignmentMessagingIfUnused,
  revokeManyAssignmentMessagingIfUnused,
} from "@/lib/assignment-permissions";

export const dynamic = "force-dynamic";

function toIdFilters(ids) {
  const result = [];
  for (const rawId of ids) {
    const str = String(rawId || "").trim();
    if (!str) continue;
    result.push(str);
    if (ObjectId.isValid(str)) {
      result.push(new ObjectId(str));
    }
  }
  return result;
}

function serializeUserBrief(u) {
  if (!u) return null;
  return {
    _id: String(u._id),
    id: String(u._id),
    name: u.name || "ব্যবহারকারী",
    email: u.email || "",
    role: u.role || "",
    studentId: u.studentId || "",
    teacherId: u.teacherId || "",
    phone: u.phone || "",
    country: u.country || "",
    image: u.image || "",
    status: u.status || "active",
  };
}

/**
 * PATCH /api/teacher-student-assignments/[id]
 * Edit batch/1-to-1 assignment, add/remove students, or change teacher.
 * Automatically syncs bidirectional messaging permissions in `contact_permissions`.
 */
export async function PATCH(request, { params }) {
  try {
    const user = await getAuthUser(request);
    if (!user || !["admin", "super_admin"].includes(String(user.role || "").toLowerCase())) {
      return NextResponse.json(
        { success: false, message: "শুধুমাত্র অ্যাডমিন বা সুপার অ্যাডমিন এই পরিবর্তন করতে পারবেন।" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const query = ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id };

    const col = getTeacherStudentAssignmentsCollection();
    const existing = await col.findOne(query);
    if (!existing) {
      return NextResponse.json(
        { success: false, message: "ব্যাচ বা পেয়ারিং খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const usersCol = getUsersCollection();

    const oldTeacherId = String(existing.teacherId || "");
    const oldStudentIds = Array.isArray(existing.studentIds)
      ? existing.studentIds.map((s) => String(s))
      : [];

    let nextTeacherId = oldTeacherId;
    let nextTeacherName = existing.teacherName || "";
    let nextTeacherEmail = existing.teacherEmail || "";

    if (body.teacherId && String(body.teacherId).trim() !== oldTeacherId) {
      const tIdRaw = String(body.teacherId).trim();
      const tQuery = ObjectId.isValid(tIdRaw) ? { _id: new ObjectId(tIdRaw) } : { _id: tIdRaw };
      const teacherDoc = await usersCol.findOne(tQuery, {
        projection: { password: 0, passwordHash: 0 },
      });
      if (!teacherDoc) {
        return NextResponse.json(
          { success: false, message: "নির্বাচিত শিক্ষককে খুঁজে পাওয়া যায়নি।" },
          { status: 404 }
        );
      }
      nextTeacherId = String(teacherDoc._id);
      nextTeacherName = teacherDoc.name || "";
      nextTeacherEmail = String(teacherDoc.email || "").toLowerCase().trim();
    }

    let nextStudentIds = [...oldStudentIds];
    if (Array.isArray(body.studentIds)) {
      nextStudentIds = Array.from(
        new Set(body.studentIds.map((s) => String(s || "").trim()).filter(Boolean))
      );
    } else if (body.studentId && existing.type === "one_to_one") {
      nextStudentIds = [String(body.studentId).trim()];
    }

    if (body.addStudentId) {
      const addId = String(body.addStudentId).trim();
      if (addId && !nextStudentIds.includes(addId)) {
        nextStudentIds.push(addId);
      }
    }

    if (body.removeStudentId) {
      const removeId = String(body.removeStudentId).trim();
      nextStudentIds = nextStudentIds.filter((s) => s !== removeId);
    }

    if (existing.type === "one_to_one" && nextStudentIds.length !== 1) {
      return NextResponse.json(
        { success: false, message: "১-টু-১ পেয়ারিংয়ে ঠিক একজন শিক্ষার্থী থাকতে হবে।" },
        { status: 400 }
      );
    }

    const updateSet = {
      teacherId: nextTeacherId,
      teacherName: nextTeacherName,
      teacherEmail: nextTeacherEmail,
      studentIds: nextStudentIds,
      updatedAt: new Date(),
    };

    if (typeof body.name === "string" && body.name.trim()) {
      updateSet.name = body.name.trim();
    }
    if (typeof body.courseTitle === "string") {
      updateSet.courseTitle = body.courseTitle.trim();
    }
    if (typeof body.schedule === "string") {
      updateSet.schedule = body.schedule.trim();
    }

    // Update DB record FIRST so permission cleanup queries accurate remaining assignments
    await col.updateOne(query, { $set: updateSet });

    // Auto-grant messaging for all current active (nextTeacherId, studentId) pairs
    if (nextStudentIds.length > 0) {
      await grantManyAssignmentMessaging(nextTeacherId, nextStudentIds, user);
    }

    // Compute removed pairs and revoke auto-granted messaging if no other assignment remains
    const nextPairSet = new Set(nextStudentIds.map((sid) => `${nextTeacherId}::${sid}`));
    const removedPairs = oldStudentIds
      .map((sid) => ({ tId: oldTeacherId, sId: sid }))
      .filter(({ tId, sId }) => !nextPairSet.has(`${tId}::${sId}`));

    await Promise.all(
      removedPairs.map(({ tId, sId }) => revokeAssignmentMessagingIfUnused(tId, sId))
    );

    const updatedDoc = await col.findOne(query);
    const idList = toIdFilters([updatedDoc.teacherId, ...(updatedDoc.studentIds || [])]);
    const users =
      idList.length > 0
        ? await usersCol
            .find({ _id: { $in: idList } }, { projection: { password: 0, passwordHash: 0 } })
            .toArray()
        : [];
    const userMap = new Map(users.map((u) => [String(u._id), serializeUserBrief(u)]));

    const activeStudents = (updatedDoc.studentIds || [])
      .map((sid) => userMap.get(String(sid)))
      .filter((st) => Boolean(st) && (st.status || "active") === "active");

    const enriched = {
      ...updatedDoc,
      _id: String(updatedDoc._id),
      id: String(updatedDoc._id),
      teacher: userMap.get(String(updatedDoc.teacherId)) || null,
      studentIds: activeStudents.map((st) => st._id),
      students: activeStudents,
    };

    return NextResponse.json({
      success: true,
      message: "ব্যাচ/পেয়ারিং সফলভাবে হালনাগাদ করা হয়েছে এবং মেসেজিং অ্যাক্সেস সিঙ্ক হয়েছে।",
      assignment: enriched,
    });
  } catch (error) {
    console.error("PATCH /api/teacher-student-assignments/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "হালনাগাদ করতে ত্রুটি হয়েছে।" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/teacher-student-assignments/[id]
 * Deletes a batch or 1-to-1 pair and revokes auto-granted messaging if unused.
 */
export async function DELETE(request, { params }) {
  try {
    const user = await getAuthUser(request);
    if (!user || !["admin", "super_admin"].includes(String(user.role || "").toLowerCase())) {
      return NextResponse.json(
        { success: false, message: "শুধুমাত্র অ্যাডমিন বা সুপার অ্যাডমিন মুছে ফেলতে পারবেন।" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const query = ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id };
    const col = getTeacherStudentAssignmentsCollection();
    const existing = await col.findOne(query);

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "ব্যাচ বা পেয়ারিং খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    await col.deleteOne(query);

    // Revoke auto-granted messaging permissions for students if no other active assignment links them
    await revokeManyAssignmentMessagingIfUnused(existing.teacherId, existing.studentIds || []);

    return NextResponse.json({
      success: true,
      message: "ব্যাচ/পেয়ারিং সফলভাবে মুছে ফেলা হয়েছে এবং প্রযোজ্য মেসেজিং অনুমতি হালনাগাদ হয়েছে।",
    });
  } catch (error) {
    console.error("DELETE /api/teacher-student-assignments/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "মুছে ফেলতে অভ্যন্তরীণ ত্রুটি হয়েছে।" },
      { status: 500 }
    );
  }
}
