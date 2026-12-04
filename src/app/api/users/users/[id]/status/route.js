import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getUsersCollection, getAuditLogsCollection } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const query = ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id };
    const collection = getUsersCollection();
    const user = await collection.findOne(query);

    if (!user) {
      return NextResponse.json({ success: false, message: "ব্যবহারকারী পাওয়া যায়নি।" }, { status: 404 });
    }

    let requestedStatus = null;
    try {
      const body = await request.json().catch(() => null);
      if (body && typeof body.status === "string") {
        const candidate = body.status.toLowerCase().trim();
        if (["active", "inactive", "suspended"].includes(candidate)) {
          requestedStatus = candidate;
        }
      }
    } catch {
      // Optional body — fallback to toggle below
    }

    const currentStatus = String(user.status || "active").toLowerCase();
    const newStatus =
      requestedStatus ||
      (currentStatus === "active"
        ? user.role === "student"
          ? "inactive"
          : "suspended"
        : "active");

    await collection.updateOne(query, {
      $set: { status: newStatus, updatedAt: new Date() },
    });

    // Record audit log
    const auditLogs = getAuditLogsCollection();
    await auditLogs.insertOne({
      actor: {
        id: request.headers.get("x-user-id") || "admin",
        role: request.headers.get("x-user-role") || "admin",
        email: request.headers.get("x-user-email") || "admin@qurankanan.com",
      },
      action: "USER_STATUS_UPDATED",
      target: {
        type: "user",
        id: user._id.toString(),
        name: user.name,
      },
      details: {
        previousStatus: currentStatus,
        newStatus,
        email: user.email,
      },
      timestamp: new Date(),
    }).catch(() => {});

    const statusLabelBn =
      newStatus === "active"
        ? "সক্রিয়"
        : newStatus === "inactive"
          ? "নিষ্ক্রিয়"
          : "স্থগিত";

    return NextResponse.json({
      success: true,
      message: `ব্যবহারকারী অ্যাকাউন্ট সফলভাবে ${statusLabelBn} করা হয়েছে।`,
      status: newStatus,
    });
  } catch (error) {
    console.error("Error updating user status:", error);
    return NextResponse.json({ success: false, message: "Error" }, { status: 500 });
  }
}
