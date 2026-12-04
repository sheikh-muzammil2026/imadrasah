import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import {
  getTeacherApplicationsCollection,
  getUsersCollection,
  generateNextTeacherId,
} from "@/lib/db";
import { destroyFromCloudinary } from "@/lib/cloudinary";

export const dynamic = "force-dynamic";

// GET /api/teacher-applications/[id]
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const query = ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id };
    const collection = getTeacherApplicationsCollection();
    const application = await collection.findOne(query);

    if (!application) {
      return NextResponse.json(
        { success: false, message: "Application not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      application: {
        ...application,
        _id: application._id ? String(application._id) : "",
      },
    });
  } catch (error) {
    console.error("Error fetching application details:", error);
    return NextResponse.json({ success: false, message: "Error loading application" }, { status: 500 });
  }
}

// PATCH /api/teacher-applications/[id]
// Body: { action: "approve" | "reject" } or { status: "approved" | "rejected" }
export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const rawAction = String(body?.action || "").toLowerCase().trim();
    const rawStatus = String(body?.status || "").toLowerCase().trim();
    const resolvedAction =
      rawAction === "approve" || rawStatus === "approved"
        ? "approve"
        : rawAction === "reject" || rawStatus === "rejected"
          ? "reject"
          : "";

    const query = ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id };
    const applicationsCollection = getTeacherApplicationsCollection();
    const usersCollection = getUsersCollection();

    const application = await applicationsCollection.findOne(query);
    if (!application) {
      return NextResponse.json({ success: false, message: "আবেদনটি খুঁজে পাওয়া যায়নি।" }, { status: 404 });
    }

    if (resolvedAction === "approve") {
      let teacherId = application.teacherId;
      if (!teacherId || application.status !== "approved") {
        teacherId = await generateNextTeacherId();
      }

      const now = new Date();
      // 1. Update Application status
      await applicationsCollection.updateOne(query, {
        $set: {
          status: "approved",
          teacherId,
          approvedAt: now,
          updatedAt: now,
        },
      });

      // 2. Link or create user in users collection
      const userEmail = application.email.toLowerCase().trim();
      const existingUser = await usersCollection.findOne({ email: userEmail });

      if (existingUser) {
        await usersCollection.updateOne(
          { _id: existingUser._id },
          {
            $set: {
              role: "teacher",
              teacherId,
              department: application.department,
              phone: application.phone || existingUser.phone,
              qualification: application.qualification,
              image: existingUser.image || application.photoUrl || null,
              updatedAt: now,
            },
          }
        );
      } else {
        await usersCollection.insertOne({
          name: application.name,
          email: userEmail,
          role: "teacher",
          teacherId,
          department: application.department,
          phone: application.phone,
          qualification: application.qualification,
          image: application.photoUrl || null,
          status: "active",
          emailVerified: true,
          createdAt: now,
          updatedAt: now,
        });
      }

      return NextResponse.json({
        success: true,
        message: `শিক্ষক আবেদন সফলভাবে অনুমোদিত হয়েছে। আইডি: ${teacherId}`,
        teacherId,
        status: "approved",
        approvedAt: now.toISOString(),
      });
    } else if (resolvedAction === "reject") {
      const reason =
        String(body.rejectionReason || body.rejectReason || body.feedback || "").trim() ||
        "অভিজ্ঞতা বা যোগ্যতার শর্ত পূরণ না হওয়ায়";
      const now = new Date();
      await applicationsCollection.updateOne(query, {
        $set: {
          status: "rejected",
          rejectionReason: reason,
          rejectedAt: now,
          updatedAt: now,
        },
      });

      return NextResponse.json({
        success: true,
        message: "শিক্ষক আবেদনটি কারণসহ বাতিল করা হয়েছে।",
        status: "rejected",
        rejectionReason: reason,
        rejectedAt: now.toISOString(),
      });
    }

    return NextResponse.json({ success: false, message: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Error updating teacher application:", error);
    return NextResponse.json({ success: false, message: "আবেদন আপডেট করতে ত্রুটি হয়েছে।" }, { status: 500 });
  }
}

// DELETE /api/teacher-applications/[id]
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const query = ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id };
    const collection = getTeacherApplicationsCollection();
    const existing = await collection.findOne(query);

    if (!existing) {
      return NextResponse.json({ success: false, message: "আবেদনটি পাওয়া যায়নি।" }, { status: 404 });
    }

    if (existing.cvPublicId) {
      try {
        await destroyFromCloudinary(existing.cvPublicId, "raw", {
          "x-user-role": request.headers.get("x-user-role") || "admin",
          "x-user-email": request.headers.get("x-user-email") || "",
          "x-user-id": request.headers.get("x-user-id") || "",
        });
      } catch (err) {
        console.warn("CV Cloudinary cleanup warning:", err?.message || err);
      }
    }

    await collection.deleteOne(query);

    return NextResponse.json({ success: true, message: "শিক্ষক আবেদন সফলভাবে মুছে ফেলা হয়েছে।" });
  } catch (error) {
    console.error("Error deleting application:", error);
    return NextResponse.json({ success: false, message: "আবেদন মুছতে সমস্যা হয়েছে।" }, { status: 500 });
  }
}
