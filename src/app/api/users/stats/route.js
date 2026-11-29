import { NextResponse } from "next/server";
import {
  getUsersCollection,
  getCoursesCollection,
  getCourseEnrollmentsCollection,
  getTeacherApplicationsCollection,
  getEbooksCollection,
  getAuditLogsCollection,
} from "@/lib/db";
import { siteConfig } from "@/config/siteConfig";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const usersCollection = getUsersCollection();
    const coursesCollection = getCoursesCollection();
    const courseEnrollmentsCollection = getCourseEnrollmentsCollection();
    const teacherApplicationsCollection = getTeacherApplicationsCollection();
    const ebooksCollection = getEbooksCollection();
    const auditLogsCollection = getAuditLogsCollection();

    const [
      totalStudents,
      totalTeachers,
      totalAdmins,
      totalCourses,
      totalEnrolled,
      pendingEnrollments,
      pendingApps,
      totalEbooks,
      totalLogs,
    ] = await Promise.all([
      usersCollection.countDocuments({ role: "student" }).catch(() => 0),
      usersCollection.countDocuments({ role: "teacher" }).catch(() => 0),
      usersCollection.countDocuments({ role: { $in: ["admin", "super_admin"] } }).catch(() => 0),
      coursesCollection.countDocuments().catch(() => 0),
      courseEnrollmentsCollection.countDocuments({ status: "approved" }).catch(() => 0),
      courseEnrollmentsCollection.countDocuments({ status: "pending" }).catch(() => 0),
      teacherApplicationsCollection.countDocuments({ status: "pending" }).catch(() => 0),
      ebooksCollection.countDocuments().catch(() => 0),
      auditLogsCollection.countDocuments().catch(() => 0),
    ]);

    return NextResponse.json({
      success: true,
      stats: {
        registeredStudents: totalStudents || 0,
        runningCourses: totalCourses > 0 ? totalCourses : (siteConfig.courses?.length || 0),
        experiencedTeachers: totalTeachers || 0,
        certifiedStudents: 0,
        totalEnrolled: totalEnrolled || 0,
        totalAdmins: totalAdmins || 0,
        totalEbooks: totalEbooks || 0,
        pendingEnrollments: pendingEnrollments || 0,
        pendingTeacherApplications: pendingApps || 0,
        totalLogs: totalLogs || 0,
      },
    });
  } catch (error) {
    console.error("Error generating system stats:", error);
    return NextResponse.json(
      {
        success: false,
        stats: {
          registeredStudents: 0,
          runningCourses: siteConfig.courses?.length || 0,
          experiencedTeachers: 0,
          certifiedStudents: 0,
          totalEnrolled: 0,
          totalAdmins: 0,
          totalEbooks: 0,
          pendingEnrollments: 0,
          pendingTeacherApplications: 0,
          totalLogs: 0,
        },
      },
      { status: 500 }
    );
  }
}
