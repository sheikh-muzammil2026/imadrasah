import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import {
  getTeacherStudentAssignmentsCollection,
  getUsersCollection,
} from "@/lib/db";
import { getAuthUser } from "@/lib/auth-helper";
import { grantManyAssignmentMessaging } from "@/lib/assignment-permissions";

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

async function enrichAssignments(rawDocs) {
  if (!Array.isArray(rawDocs) || rawDocs.length === 0) return [];

  const allUserIds = new Set();
  for (const doc of rawDocs) {
    if (doc.teacherId) allUserIds.add(String(doc.teacherId));
    if (Array.isArray(doc.studentIds)) {
      for (const sid of doc.studentIds) {
        if (sid) allUserIds.add(String(sid));
      }
    }
  }

  const usersCol = getUsersCollection();
  const idList = toIdFilters(Array.from(allUserIds));
  const users =
    idList.length > 0
      ? await usersCol
          .find(
            { _id: { $in: idList } },
            { projection: { password: 0, passwordHash: 0 } }
          )
          .toArray()
      : [];

  const userMap = new Map();
  for (const u of users) {
    userMap.set(String(u._id), serializeUserBrief(u));
  }

  return rawDocs.map((doc) => {
    const teacherObj = userMap.get(String(doc.teacherId)) || null;
    const studentIds = Array.isArray(doc.studentIds)
      ? doc.studentIds.map((s) => String(s))
      : [];
    const students = studentIds
      .map((sid) => userMap.get(sid))
      .filter((st) => Boolean(st) && (st.status || "active") === "active");

    return {
      ...doc,
      _id: String(doc._id),
      id: String(doc._id),
      teacherId: String(doc.teacherId || ""),
      teacherName: teacherObj?.name || doc.teacherName || "নির্ধারিত উস্তাদ",
      teacherEmail: teacherObj?.email || doc.teacherEmail || "",
      teacher: teacherObj,
      studentIds: students.map((st) => st._id),
      students,
    };
  });
}

/**
 * GET /api/teacher-student-assignments
 * Role-aware listing of Batch/Group and 1-to-1 teacher-student assignments.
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
    const type = searchParams.get("type"); // "batch" | "one_to_one"
    const teacherIdParam = searchParams.get("teacherId");
    const studentIdParam = searchParams.get("studentId");

    const query = { status: { $ne: "deleted" } };
    if (type === "batch" || type === "one_to_one") {
      query.type = type;
    }

    const role = String(user.role || "").toLowerCase();
    if (role === "admin" || role === "super_admin") {
      if (teacherIdParam) query.teacherId = String(teacherIdParam);
      if (studentIdParam) query.studentIds = String(studentIdParam);
    } else if (role === "teacher") {
      const teacherOr = [{ teacherId: String(user.id) }];
      if (user.email) {
        teacherOr.push({ teacherEmail: String(user.email).toLowerCase().trim() });
      }
      query.$or = teacherOr;
    } else if (role === "student") {
      query.studentIds = String(user.id);
    } else {
      return NextResponse.json({ success: true, assignments: [] });
    }

    const col = getTeacherStudentAssignmentsCollection();
    const rawDocs = await col.find(query).sort({ createdAt: -1 }).toArray();
    const assignments = await enrichAssignments(rawDocs);

    return NextResponse.json({ success: true, assignments });
  } catch (error) {
    console.error("GET /api/teacher-student-assignments error:", error);
    return NextResponse.json(
      { success: false, message: "ব্যাচ ও শিক্ষক অ্যাসাইনমেন্ট লোড করতে ত্রুটি হয়েছে।" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/teacher-student-assignments
 * Admin / Super Admin creates a Batch/Group or 1-to-1 pairing and auto-grants messaging access.
 */
export async function POST(request) {
  try {
    const user = await getAuthUser(request);
    if (!user || !["admin", "super_admin"].includes(String(user.role || "").toLowerCase())) {
      return NextResponse.json(
        { success: false, message: "শুধুমাত্র অ্যাডমিন বা সুপার অ্যাডমিন ব্যাচ ও পেয়ারিং তৈরি করতে পারবেন।" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const type = body.type === "one_to_one" ? "one_to_one" : "batch";
    const teacherId = String(body.teacherId || "").trim();
    const name = String(body.name || "").trim();
    const courseTitle = String(body.courseTitle || "").trim();
    const schedule = String(body.schedule || "").trim();

    let rawStudentIds = [];
    if (Array.isArray(body.studentIds)) {
      rawStudentIds = body.studentIds;
    } else if (body.studentId) {
      rawStudentIds = [body.studentId];
    }

    const studentIds = Array.from(
      new Set(rawStudentIds.map((id) => String(id || "").trim()).filter(Boolean))
    );

    if (!teacherId) {
      return NextResponse.json(
        { success: false, message: "একজন শিক্ষক নির্বাচন করা আবশ্যক।" },
        { status: 400 }
      );
    }

    if (type === "batch" && !name) {
      return NextResponse.json(
        { success: false, message: "ব্যাচের নাম প্রদান করা আবশ্যক।" },
        { status: 400 }
      );
    }

    if (type === "one_to_one" && studentIds.length !== 1) {
      return NextResponse.json(
        { success: false, message: "১-টু-১ পেয়ারিংয়ের জন্য ঠিক একজন শিক্ষার্থী নির্বাচন করুন।" },
        { status: 400 }
      );
    }

    const usersCol = getUsersCollection();
    const teacherQuery = ObjectId.isValid(teacherId)
      ? { _id: new ObjectId(teacherId) }
      : { _id: teacherId };
    const teacherDoc = await usersCol.findOne(teacherQuery, {
      projection: { password: 0, passwordHash: 0 },
    });

    if (!teacherDoc) {
      return NextResponse.json(
        { success: false, message: "নির্বাচিত শিক্ষককে খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    const canonicalTeacherId = String(teacherDoc._id);

    // Validate students exist
    let canonicalStudentIds = [];
    if (studentIds.length > 0) {
      const studentDocs = await usersCol
        .find(
          { _id: { $in: toIdFilters(studentIds) } },
          { projection: { _id: 1, name: 1, status: 1 } }
        )
        .toArray();

      canonicalStudentIds = studentDocs.map((s) => String(s._id));
      if (type === "one_to_one" && canonicalStudentIds.length !== 1) {
        return NextResponse.json(
          { success: false, message: "নির্বাচিত শিক্ষার্থীকে খুঁজে পাওয়া যায়নি।" },
          { status: 404 }
        );
      }
    }

    const col = getTeacherStudentAssignmentsCollection();

    // Prevent duplicate active 1-to-1 pair for same teacher + student
    if (type === "one_to_one") {
      const existingPair = await col.findOne({
        type: "one_to_one",
        status: { $ne: "deleted" },
        teacherId: canonicalTeacherId,
        studentIds: canonicalStudentIds[0],
      });
      if (existingPair) {
        return NextResponse.json(
          { success: false, message: "এই শিক্ষক ও শিক্ষার্থীর মধ্যে ইতোমধ্যেই একটি ১-টু-১ পেয়ারিং রয়েছে।" },
          { status: 409 }
        );
      }
    }

    const now = new Date();
    const newDoc = {
      type,
      name:
        type === "batch"
          ? name
          : name || `১-টু-১ ক্লাস`,
      courseTitle: courseTitle || "",
      schedule: schedule || "",
      teacherId: canonicalTeacherId,
      teacherName: teacherDoc.name || "",
      teacherEmail: String(teacherDoc.email || "").toLowerCase().trim(),
      studentIds: canonicalStudentIds,
      status: "active",
      createdBy: String(user.id || ""),
      createdByEmail: user.email || "",
      createdAt: now,
      updatedAt: now,
    };

    const insertRes = await col.insertOne(newDoc);

    // Automatically grant bidirectional messaging permission for all assigned students
    if (canonicalStudentIds.length > 0) {
      await grantManyAssignmentMessaging(canonicalTeacherId, canonicalStudentIds, user);
    }

    const [enriched] = await enrichAssignments([
      { ...newDoc, _id: insertRes.insertedId },
    ]);

    return NextResponse.json(
      {
        success: true,
        message:
          type === "batch"
            ? "ব্যাচ তৈরি হয়েছে এবং শিক্ষার্থী-শিক্ষক স্বয়ংক্রিয় মেসেজিং চালু করা হয়েছে।"
            : "১-টু-১ শিক্ষক-শিক্ষার্থী পেয়ারিং সম্পন্ন হয়েছে এবং সরাসরি মেসেজিং চালু করা হয়েছে।",
        assignment: enriched,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/teacher-student-assignments error:", error);
    return NextResponse.json(
      { success: false, message: "অ্যাসাইনমেন্ট সংরক্ষণ করতে অভ্যন্তরীণ ত্রুটি হয়েছে।" },
      { status: 500 }
    );
  }
}
