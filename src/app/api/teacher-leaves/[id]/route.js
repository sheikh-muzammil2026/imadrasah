import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getTeacherLeavesCollection } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-helper";

export const dynamic = "force-dynamic";

/**
 * PATCH /api/teacher-leaves/[id]
 * Admin approves or rejects teacher leave request
 */
export async function PATCH(request, { params }) {
  try {
    const user = await getAuthUser(request);
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "আবেদন আইডি প্রয়োজন।" },
        { status: 400 }
      );
    }

    // Role check: Only admin or super_admin can approve/reject
    if (user && user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "অননুমোদিত অনুরোধ। শুধুমাত্র অ্যাডমিন সিদ্ধান্ত দিতে পারেন।" },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { status, adminRemarks = "" } = body;

    if (!status || !["approved", "rejected", "pending"].includes(status)) {
      return NextResponse.json(
        { success: false, message: "সঠিক স্ট্যাটাস নির্বাচন করুন (approved/rejected/pending)।" },
        { status: 400 }
      );
    }

    let filter = {};
    try {
      filter = { _id: new ObjectId(id) };
    } catch {
      filter = { _id: id };
    }

    const collection = getTeacherLeavesCollection();
    const existing = await collection.findOne(filter);

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "ছুটির আবেদনটি পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    const updateFields = {
      status,
      adminRemarks: String(adminRemarks).trim(),
      reviewedBy: user?.name || user?.email || "Admin",
      reviewedAt: new Date(),
      updatedAt: new Date(),
    };

    await collection.updateOne(filter, { $set: updateFields });

    return NextResponse.json({
      success: true,
      message:
        status === "approved"
          ? "ছুটির আবেদনটি সফলভাবে অনুমোদন করা হয়েছে।"
          : status === "rejected"
          ? "ছুটির আবেদনটি প্রত্যাখ্যান করা হয়েছে।"
          : "স্ট্যাটাস আপডেট করা হয়েছে।",
      leave: {
        ...existing,
        ...updateFields,
      },
    });
  } catch (error) {
    console.error("PATCH /api/teacher-leaves/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "ছুটির আবেদন আপডেট করতে ব্যর্থ হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/teacher-leaves/[id]
 * Cancel/Delete pending leave request
 */
export async function DELETE(request, { params }) {
  try {
    const user = await getAuthUser(request);
    const { id } = await params;

    let filter = {};
    try {
      filter = { _id: new ObjectId(id) };
    } catch {
      filter = { _id: id };
    }

    const collection = getTeacherLeavesCollection();
    const existing = await collection.findOne(filter);

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "ছুটির আবেদনটি পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    // Role check: Only the applicant teacher or admin can delete
    if (
      user &&
      user.role === "teacher" &&
      user.email?.toLowerCase() !== existing.teacherEmail?.toLowerCase()
    ) {
      return NextResponse.json(
        { success: false, message: "অন্য শিক্ষকের আবেদন মুছে ফেলার অনুমতি নেই।" },
        { status: 403 }
      );
    }

    await collection.deleteOne(filter);

    return NextResponse.json({
      success: true,
      message: "ছুটির আবেদন সফলভাবে মুছে ফেলা হয়েছে।",
    });
  } catch (error) {
    console.error("DELETE /api/teacher-leaves/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "আবেদন মুছতে সমস্যা হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}
