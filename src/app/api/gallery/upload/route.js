import { NextResponse } from "next/server";
import { uploadToCloudinary } from "@/lib/cloudinary";

export const dynamic = "force-dynamic";

const MAX_IMAGE_DATA_URI_LENGTH = 11 * 1024 * 1024;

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

// POST /api/gallery/upload (Admin / Super Admin only)
export async function POST(request) {
  try {
    const auth = extractAdminContext(request);
    if (!auth.isAdmin) {
      return NextResponse.json(
        {
          success: false,
          message: "অ্যাক্সেস অস্বীকৃত: শুধুমাত্র অ্যাডমিন বা সুপার অ্যাডমিন ছবি আপলোড করতে পারবেন।",
        },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { fileData, folder } = body;

    if (!fileData || typeof fileData !== "string" || !fileData.startsWith("data:image/")) {
      return NextResponse.json(
        { success: false, message: "শুধুমাত্র বৈধ ছবির ফাইল (JPG, PNG, WEBP, GIF) আপলোড করা যাবে।" },
        { status: 400 }
      );
    }

    if (fileData.length > MAX_IMAGE_DATA_URI_LENGTH) {
      return NextResponse.json(
        { success: false, message: "ছবির আকার সর্বোচ্চ ৮ মেগাবাইটের মধ্যে হতে হবে।" },
        { status: 400 }
      );
    }

    const uploaded = await uploadToCloudinary({
      file: fileData,
      folder: folder || "imadrasah/gallery",
      resourceType: "image",
      authHeaders: auth.authHeaders,
    });

    return NextResponse.json({
      success: true,
      url: uploaded.url,
      publicId: uploaded.publicId,
      width: uploaded.width,
      height: uploaded.height,
    });
  } catch (error) {
    console.error("Error in POST /api/gallery/upload:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Cloudinary ছবি আপলোড ব্যর্থ হয়েছে।",
      },
      { status: 500 }
    );
  }
}
