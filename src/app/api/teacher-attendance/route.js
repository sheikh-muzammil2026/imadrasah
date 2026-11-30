import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getTeacherAttendanceCollection, getUsersCollection } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-helper";

export const dynamic = "force-dynamic";

/**
 * GET /api/teacher-attendance
 * Fetch teacher attendance records with optional filtering by date, month, or teacher
 */
export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    const { searchParams } = new URL(request.url);

    const teacherEmail = searchParams.get("teacherEmail");
    const teacherId = searchParams.get("teacherId");
    const date = searchParams.get("date");
    const month = searchParams.get("month"); // e.g. "2026-11"

    const query = {};

    // Role-based visibility
    if (user && user.role === "teacher") {
      // Teachers view their own attendance
      query.$or = [
        { teacherEmail: user.email.toLowerCase() },
        { teacherId: user.teacherId || user.id },
      ];
    } else if (teacherEmail) {
      query.teacherEmail = teacherEmail.toLowerCase().trim();
    } else if (teacherId) {
      query.teacherId = teacherId.trim();
    }

    if (date) {
      query.date = date;
    } else if (month) {
      // Prefix match on "YYYY-MM"
      query.date = { $regex: `^${month}` };
    }

    const collection = getTeacherAttendanceCollection();
    const records = await collection
      .find(query)
      .sort({ date: -1, createdAt: -1 })
      .toArray();

    // Compute summary stats
    let totalDaysPresent = 0;
    let totalClassesConducted = 0;
    let totalTeachingHours = 0;

    records.forEach((r) => {
      if (r.status === "present" || r.status === "late") {
        totalDaysPresent += 1;
      }
      totalClassesConducted += Number(r.totalClasses) || (Array.isArray(r.classesConducted) ? r.classesConducted.length : 1);
      totalTeachingHours += Number(r.totalHours) || 0;
    });

    return NextResponse.json({
      success: true,
      count: records.length,
      records,
      stats: {
        totalDaysPresent,
        totalClassesConducted,
        totalTeachingHours: Number(totalTeachingHours.toFixed(1)),
      },
    });
  } catch (error) {
    console.error("GET /api/teacher-attendance error:", error);
    return NextResponse.json(
      { success: false, message: "শিক্ষক হাজিরা তালিকা লোড করতে সমস্যা হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}

/**
 * POST /api/teacher-attendance
 * Teacher Daily Check-in / Class Log submission
 */
export async function POST(request) {
  try {
    const user = await getAuthUser(request);
    const body = await request.json().catch(() => ({}));

    const {
      date = new Date().toISOString().split("T")[0],
      checkInTime = new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" }),
      status = "present",
      teacherId,
      teacherName,
      teacherEmail,
      classesConducted = [],
      totalHours,
      totalClasses,
      notes = "",
    } = body;

    const resolvedTeacherEmail = String(
      teacherEmail || user?.email || ""
    ).trim().toLowerCase();

    const resolvedTeacherName = String(
      teacherName || user?.name || "সম্মানিত শিক্ষক"
    ).trim();

    const resolvedTeacherId = String(
      teacherId || user?.teacherId || "0203"
    ).trim();

    if (!resolvedTeacherEmail) {
      return NextResponse.json(
        { success: false, message: "শিক্ষকের ইমেইল বা পরিচয় আবশ্যক।" },
        { status: 400 }
      );
    }

    // Calculate hours and classes
    let computedHours = 0;
    if (Array.isArray(classesConducted) && classesConducted.length > 0) {
      computedHours = classesConducted.reduce((sum, c) => sum + (Number(c.durationHours) || 1), 0);
    } else {
      computedHours = Number(totalHours) || 1.5;
    }

    const computedClasses = Array.isArray(classesConducted) && classesConducted.length > 0
      ? classesConducted.length
      : Number(totalClasses) || 1;

    const collection = getTeacherAttendanceCollection();

    // Check if check-in for this teacher and date already exists
    const existing = await collection.findOne({
      teacherEmail: resolvedTeacherEmail,
      date,
    });

    const attendanceDoc = {
      teacherId: resolvedTeacherId,
      teacherName: resolvedTeacherName,
      teacherEmail: resolvedTeacherEmail,
      date,
      checkInTime: checkInTime || existing?.checkInTime || "১০:০০ AM",
      status: status || "present",
      totalHours: Number(computedHours.toFixed(1)),
      totalClasses: computedClasses,
      classesConducted: Array.isArray(classesConducted) ? classesConducted : [],
      notes: notes || "",
      updatedAt: new Date(),
    };

    if (existing) {
      await collection.updateOne(
        { _id: existing._id },
        {
          $set: {
            ...attendanceDoc,
            updatedAt: new Date(),
          },
        }
      );

      return NextResponse.json({
        success: true,
        message: "আজকের হাজিরা ও ক্লাস লগ সফলভাবে হালনাগাদ করা হয়েছে!",
        record: { ...existing, ...attendanceDoc },
      });
    }

    attendanceDoc.createdAt = new Date();
    const result = await collection.insertOne(attendanceDoc);

    return NextResponse.json({
      success: true,
      message: "আজকের হাজিরা ও ক্লাস লগ সফলভাবে গৃহীত হয়েছে!",
      record: { ...attendanceDoc, _id: result.insertedId },
    });
  } catch (error) {
    console.error("POST /api/teacher-attendance error:", error);
    return NextResponse.json(
      { success: false, message: "হাজিরা সংরক্ষণ করতে সমস্যা হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}
