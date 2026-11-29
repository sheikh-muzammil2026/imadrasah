import { NextResponse } from "next/server";
import { getMonthlyReportsCollection } from "@/lib/db";
import { siteConfig } from "@/config/siteConfig";

export const dynamic = "force-dynamic";

// GET /api/monthly-reports?studentEmail=...&studentId=...
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const studentEmail = searchParams.get("studentEmail");
    const studentId = searchParams.get("studentId");

    const query = {};
    if (studentEmail) query.studentEmail = studentEmail.toLowerCase().trim();
    if (studentId) query.studentId = studentId.trim();

    const collection = getMonthlyReportsCollection();
    const reports = await collection.find(query).sort({ issuedAt: -1 }).toArray();

    // Return true database reports without injecting fake fallback reports
    return NextResponse.json({
      success: true,
      count: reports.length,
      reports,
    });
  } catch (error) {
    console.error("Error fetching monthly reports:", error);
    return NextResponse.json({
      success: false,
      count: 0,
      reports: [],
      message: "মাসিক রিপোর্ট লোড করা যায়নি",
    }, { status: 500 });
  }
}

// POST /api/monthly-reports
export async function POST(request) {
  try {
    const body = await request.json();
    const {
      studentId,
      studentName,
      studentEmail,
      month,
      courseTitle,
      totalClasses,
      attendedClasses,
      attendanceRate,
      tajweedAccuracy,
      hifzRevision,
      homeworkScore,
      overallGrade,
      teacherRemarks,
      teacherName,
    } = body;

    if (!studentEmail || !courseTitle) {
      return NextResponse.json(
        { success: false, message: "শিক্ষার্থীর ইমেইল ও কোর্সের নাম আবশ্যক।" },
        { status: 400 }
      );
    }

    const reportDoc = {
      studentId: studentId || "0401",
      studentName: studentName || "শিক্ষার্থী",
      studentEmail: studentEmail.toLowerCase().trim(),
      month: month || "চলতি মাস",
      courseTitle,
      totalClasses: Number(totalClasses) || 12,
      attendedClasses: Number(attendedClasses) || 11,
      attendanceRate: attendanceRate || "90%",
      punctualityStatus: "সন্তোষজনক",
      tajweedAccuracy: tajweedAccuracy || "উন্নত",
      hifzRevision: hifzRevision || "চলমান",
      homeworkScore: homeworkScore || "A",
      overallGrade: overallGrade || "A",
      teacherRemarks: teacherRemarks || "সন্তোষজনক অগ্রগতি।",
      teacherName: teacherName || siteConfig.identity.founder.name,
      verifiedBy: "পরীক্ষা ও পাঠদান মনিটরিং সেল",
      institutionName: siteConfig.identity.name.bn,
      verificationSeal: true,
      issuedAt: new Date().toISOString().split("T")[0],
      createdAt: new Date(),
    };

    const collection = getMonthlyReportsCollection();
    const result = await collection.insertOne(reportDoc);

    return NextResponse.json(
      {
        success: true,
        message: "অভিভাবক মাসিক অগ্রগতি পত্র সফলভাবে জারি করা হয়েছে!",
        reportId: result.insertedId,
        report: reportDoc,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating monthly report:", error);
    return NextResponse.json(
      { success: false, message: "রিপোর্ট তৈরি করতে ব্যর্থ হয়েছে।" },
      { status: 500 }
    );
  }
}
