import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getGalleryCollection } from "@/lib/db";
import { destroyFromCloudinary } from "@/lib/cloudinary";

export const dynamic = "force-dynamic";

function extractAdminContext(request) {
  const headerRole = (request.headers.get("x-user-role") || "").toLowerCase().trim();
  const cookieRole = decodeURIComponent(
    request.cookies.get("qk_role")?.value || ""
  )
    .toLowerCase()
    .trim();

  let userEmail = (request.headers.get("x-user-email") || "").toLowerCase().trim();
  let userId = request.headers.get("x-user-id") || "";
  let role = headerRole || cookieRole;

  const qkUserRaw = request.cookies.get("qk_user")?.value;
  if (qkUserRaw) {
    try {
      const parsed = JSON.parse(decodeURIComponent(qkUserRaw));
      role = role || (parsed?.role || "").toLowerCase().trim();
      userEmail = userEmail || (parsed?.email || "").toLowerCase().trim();
      userId = userId || parsed?.id || "";
    } catch {
      // Ignore malformed cookie
    }
  }

  return {
    isAdmin: role === "admin" || role === "super_admin",
    authHeaders: {
      "x-user-role": role,
      "x-user-email": userEmail,
      "x-user-id": String(userId || ""),
    },
  };
}

// DELETE /api/gallery/[id] (Admin / Super Admin only)
export async function DELETE(request, { params }) {
  try {
    const auth = extractAdminContext(request);
    if (!auth.isAdmin) {
      return NextResponse.json(
        {
          success: false,
          message: "অ্যাক্সেস অস্বীকৃত: শুধুমাত্র অ্যাডমিন বা সুপার অ্যাডমিন আইটেম মুছতে পারবেন।",
        },
        { status: 403 }
      );
    }

    const { id } = await params;
    const query = ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id };

    const collection = getGalleryCollection();
    const existing = await collection.findOne(query);

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "গ্যালারি আইটেমটি খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    if (existing.type === "image" && existing.publicId) {
      try {
        await destroyFromCloudinary(existing.publicId, "image", auth.authHeaders);
      } catch (cloudErr) {
        console.warn("Cloudinary delete cleanup warning:", cloudErr?.message || cloudErr);
      }
    }

    await collection.deleteOne(query);

    return NextResponse.json({
      success: true,
      message: "গ্যালারি আইটেম সফলভাবে মুছে ফেলা হয়েছে।",
    });
  } catch (error) {
    console.error("Error in DELETE /api/gallery/[id]:", error);
    return NextResponse.json(
      { success: false, message: "গ্যালারি আইটেম মুছতে সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}
