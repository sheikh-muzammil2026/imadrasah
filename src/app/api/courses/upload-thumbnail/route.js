import { NextResponse } from "next/server";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { getServerSessionUser } from "@/lib/express-server";

export const dynamic = "force-dynamic";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_IMAGE_DATA_URI_LENGTH = 7.5 * 1024 * 1024;
const ALLOWED_MIME_PREFIXES = [
  "data:image/jpeg;base64,",
  "data:image/jpg;base64,",
  "data:image/png;base64,",
  "data:image/webp;base64,",
  "data:image/gif;base64,",
];

function sanitizePublicId(fileName) {
  const base = String(fileName || "course-thumb")
    .replace(/\.[a-zA-Z0-9]+$/, "")
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 48);
  return `${base || "course_thumb"}_${Date.now()}`;
}

/**
 * POST /api/courses/upload-thumbnail
 * Authenticated for Teacher, Admin, and Super Admin.
 * Uploads course thumbnail directly to Cloudinary (`imadrasah/courses`) and returns `url`.
 */
export async function POST(request) {
  try {
    const sessionUser = await getServerSessionUser();
    const headerRole = (request.headers.get("x-user-role") || "").toLowerCase().trim();
    const role = (sessionUser?.role || headerRole || "").toLowerCase().trim();

    if (!["teacher", "admin", "super_admin"].includes(role)) {
      return NextResponse.json(
        {
          success: false,
          message: "অননুমোদিত অনুরোধ। শুধুমাত্র শিক্ষক বা অ্যাডমিন কোর্সের ছবি আপলোড করতে পারেন।",
        },
        { status: 403 }
      );
    }

    let fileData = null;
    let fileName = "course-thumb";
    let fileSize = 0;

    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      if (!file || typeof file === "string") {
        return NextResponse.json(
          { success: false, message: "অনুগ্রহ করে একটি ছবির ফাইল নির্বাচন করুন।" },
          { status: 400 }
        );
      }
      fileName = file.name || "course-thumb";
      fileSize = file.size;
      const mime = file.type || "image/jpeg";
      const buffer = Buffer.from(await file.arrayBuffer());
      fileData = `data:${mime};base64,${buffer.toString("base64")}`;
    } else {
      const body = await request.json().catch(() => ({}));
      fileData = body.fileData;
      fileName = body.fileName || "course-thumb";
      fileSize = Number(body.fileSize) || 0;
    }

    if (!fileData || typeof fileData !== "string") {
      return NextResponse.json(
        { success: false, message: "ছবির ফাইল পাওয়া যায়নি।" },
        { status: 400 }
      );
    }

    const isValidMime = ALLOWED_MIME_PREFIXES.some((prefix) =>
      fileData.toLowerCase().startsWith(prefix)
    );
    if (!isValidMime) {
      return NextResponse.json(
        {
          success: false,
          message: "শুধুমাত্র JPG, PNG, WEBP অথবা GIF ফরম্যাটের ছবি আপলোড করা যাবে।",
        },
        { status: 400 }
      );
    }

    if (
      fileData.length > MAX_IMAGE_DATA_URI_LENGTH ||
      (fileSize > 0 && fileSize > MAX_IMAGE_BYTES)
    ) {
      return NextResponse.json(
        { success: false, message: "ছবির আকার সর্বোচ্চ ৫ মেগাবাইটের মধ্যে হতে হবে।" },
        { status: 400 }
      );
    }

    const authHeaders = {
      "x-user-role": role,
      "x-user-id": String(sessionUser?.id || request.headers.get("x-user-id") || ""),
      "x-user-email": String(sessionUser?.email || request.headers.get("x-user-email") || ""),
    };

    const cleanPublicId = sanitizePublicId(fileName);
    const uploaded = await uploadToCloudinary({
      file: fileData,
      folder: "imadrasah/courses",
      resourceType: "image",
      publicId: cleanPublicId,
      fileName,
      fileSize,
      authHeaders,
    });

    return NextResponse.json({
      success: true,
      url: uploaded.url,
      publicId: uploaded.publicId || null,
      fileName,
    });
  } catch (error) {
    console.error("POST /api/courses/upload-thumbnail error:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "থাম্বনেইল ছবি আপলোড করতে সমস্যা হয়েছে।",
      },
      { status: 500 }
    );
  }
}
