import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getContactPermissionsCollection } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-helper";

export const dynamic = "force-dynamic";

/**
 * DELETE /api/messages/admin/permissions/:id
 * Super Admin Endpoint: Revoke contact permission
 */
export async function DELETE(request, { params }) {
  try {
    const user = await getAuthUser(request);
    if (!user || user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "অ্যাক্সেস অস্বীকৃত: শুধুমাত্র সুপার অ্যাডমিন অনুমোদিত।" },
        { status: 403 }
      );
    }

    const { id } = await params;
    if (!id) {
      return NextResponse.json(
        { success: false, message: "অনুমতি আইডি আবশ্যক।" },
        { status: 400 }
      );
    }

    const permissionsCollection = getContactPermissionsCollection();
    const permQuery = ObjectId.isValid(id)
      ? { _id: new ObjectId(id) }
      : { id };

    const deleted = await permissionsCollection.findOneAndDelete(permQuery);

    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "অনুমতি রেকর্ডটি খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "বার্তা প্রেরণের অনুমতি সফলভাবে প্রত্যাহার করা হয়েছে।",
    });
  } catch (error) {
    console.error("DELETE /api/messages/admin/permissions/:id error:", error);
    return NextResponse.json(
      { success: false, message: "অনুমতি প্রত্যাহার করতে ব্যর্থ হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}
