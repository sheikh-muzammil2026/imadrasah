import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getTeacherLeavesCollection } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-helper";

export const dynamic = "force-dynamic";

/**
 * GET /api/teacher-leaves
 * Retrieve teacher leave applications with optional filtering
 */
export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    const { searchParams } = new URL(request.url);

    const statusFilter = searchParams.get("status"); // "pending", "approved", "rejected"
    const teacherEmail = searchParams.get("teacherEmail");
    const teacherId = searchParams.get("teacherId");

    const query = {};

    // Role-based filtering
    if (user && user.role === "teacher") {
      // Teachers only view their own leave requests
      query.$or = [
        { teacherEmail: user.email.toLowerCase() },
        { teacherId: user.teacherId || user.id },
      ];
    } else if (teacherEmail) {
      query.teacherEmail = teacherEmail.toLowerCase().trim();
    } else if (teacherId) {
      query.teacherId = teacherId.trim();
    }

    if (statusFilter && statusFilter !== "all") {
      query.status = statusFilter;
    }

    const collection = getTeacherLeavesCollection();
    const leaves = await collection
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    // Summary stats
    let totalPending = 0;
    let totalApproved = 0;
    let totalRejected = 0;
    let totalEmergency = 0;

    leaves.forEach((l) => {
      if (l.status === "pending") totalPending += 1;
      else if (l.status === "approved") totalApproved += 1;
      else if (l.status === "rejected") totalRejected += 1;

      if (l.isEmergency) totalEmergency += 1;
    });

    return NextResponse.json({
      success: true,
      count: leaves.length,
      leaves,
      stats: {
        total: leaves.length,
        pending: totalPending,
        approved: totalApproved,
        rejected: totalRejected,
        emergency: totalEmergency,
      },
    });
  } catch (error) {
    console.error("GET /api/teacher-leaves error:", error);
    return NextResponse.json(
      { success: false, message: "ছুটির আবেদন তালিকা লোড করতে সমস্যা হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}

/**
 * POST /api/teacher-leaves
 * Submit teacher leave application with 7-day advance notice rule enforcement
 */
export async function POST(request) {
  try {
    const user = await getAuthUser(request);
    const body = await request.json().catch(() => ({}));

    const {
      leaveType = "personal",
      startDate,
      endDate,
      isEmergency = false,
      emergencyReason = "",
      reason = "",
      substituteTeacher = "",
      teacherId,
      teacherName,
      teacherEmail,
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

    if (!startDate || !endDate) {
      return NextResponse.json(
        { success: false, message: "ছুটি শুরুর তারিখ এবং সমাপ্তির তারিখ নির্বাচন করুন।" },
        { status: 400 }
      );
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return NextResponse.json(
        { success: false, message: "প্রদত্ত তারিখ সঠিক নয়।" },
        { status: 400 }
      );
    }

    if (end < start) {
      return NextResponse.json(
        { success: false, message: "ছুটি সমাপ্তির তারিখ শুরুর তারিখের পূর্ববর্তী হতে পারে না।" },
        { status: 400 }
      );
    }

    // Seven-day advance notice check
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startCompare = new Date(startDate);
    startCompare.setHours(0, 0, 0, 0);

    const diffMs = startCompare.getTime() - today.getTime();
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

    if (!isEmergency && diffDays < 7) {
      return NextResponse.json(
        {
          success: false,
          message:
            "সাধারণ ছুটির জন্য কমপক্ষে ৭ দিন পূর্বে আবেদন করা আবশ্যক। জরুরি পরিস্থিতিতে 'জরুরি ছুটি' অপশনটি নির্বাচন করে সঠিক কারণ উল্লেখ করুন।",
        },
        { status: 400 }
      );
    }

    if (isEmergency && !emergencyReason.trim() && !reason.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "জরুরি ছুটির ক্ষেত্রে উপযুক্ত কারণ ও ব্যাখ্যা উল্লেখ করা আবশ্যক।",
        },
        { status: 400 }
      );
    }

    if (!reason.trim()) {
      return NextResponse.json(
        { success: false, message: "ছুটির সুনির্দিষ্ট কারণ উল্লেখ করুন।" },
        { status: 400 }
      );
    }

    // Calculate days count
    const daysCount = Math.max(
      1,
      Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
    );

    const collection = getTeacherLeavesCollection();

    const leaveDoc = {
      teacherId: resolvedTeacherId,
      teacherName: resolvedTeacherName,
      teacherEmail: resolvedTeacherEmail,
      leaveType,
      startDate,
      endDate,
      daysCount,
      isEmergency: Boolean(isEmergency),
      emergencyReason: isEmergency ? String(emergencyReason || reason).trim() : "",
      reason: String(reason).trim(),
      substituteTeacher: String(substituteTeacher || "").trim(),
      status: "pending", // "pending" | "approved" | "rejected"
      adminRemarks: "",
      reviewedBy: null,
      reviewedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await collection.insertOne(leaveDoc);

    return NextResponse.json({
      success: true,
      message: "ছুটির আবেদন সফলভাবে জমা হয়েছে। প্রশাসন পর্যালোচনা করে সিদ্ধান্ত জানাবে ইনশাআল্লাহ।",
      leave: {
        ...leaveDoc,
        _id: result.insertedId,
      },
    });
  } catch (error) {
    console.error("POST /api/teacher-leaves error:", error);
    return NextResponse.json(
      { success: false, message: "ছুটির আবেদন জমা দিতে সমস্যা হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}
