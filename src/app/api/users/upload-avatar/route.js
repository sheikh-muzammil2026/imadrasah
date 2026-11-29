import { NextResponse } from "next/server";
import { uploadToCloudinary } from "@/lib/cloudinary";

export const dynamic = "force-dynamic";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_AVATAR_DATA_URI_LENGTH = 7.5 * 1024 * 1024;

const ALLOWED_MIMES = [
  "data:image/jpeg;base64,",
  "data:image/jpg;base64,",
  "data:image/png;base64,",
  "data:image/webp;base64,",
];

function sanitizeAvatarPublicId(fileName) {
  const base = String(fileName || "user-avatar")
    .replace(/\.[a-zA-Z0-9]+$/, "")
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 48);
  return `${base || "user_avatar"}_${Date.now()}`;
}

// POST /api/users/upload-avatar
export async function POST(request) {
  try {
    let fileData = null;
    let fileName = "user-avatar";
    let fileSize = 0;

    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      if (!file || typeof file === "string") {
        return NextResponse.json(
          { success: false, message: "অনুগ্রহ করে একটি ছবি (.jpg, .jpeg, .png, .webp) নির্বাচন করুন।" },
          { status: 400 }
        );
      }
      fileName = file.name || "user-avatar";
      fileSize = file.size;
      const buffer = Buffer.from(await file.arrayBuffer());
      const mime = file.type || "image/jpeg";
      fileData = `data:${mime};base64,${buffer.toString("base64")}`;
    } else {
      const body = await request.json().catch(() => ({}));
      fileData = body.fileData;
      fileName = body.fileName || "user-avatar";
      fileSize = body.fileSize || 0;
    }

    if (!fileData || typeof fileData !== "string") {
      return NextResponse.json(
        { success: false, message: "অনুগ্রহ করে একটি ছবি (.jpg, .jpeg, .png, .webp) নির্বাচন করুন।" },
        { status: 400 }
      );
    }

    const isValidMime = ALLOWED_MIMES.some((mime) => fileData.startsWith(mime));
    if (!isValidMime) {
      return NextResponse.json(
        { success: false, message: "শুধুমাত্র .jpg, .jpeg, .png অথবা .webp ফরম্যাটের ছবি আপলোড করা যাবে।" },
        { status: 400 }
      );
    }

    if (
      fileData.length > MAX_AVATAR_DATA_URI_LENGTH ||
      (typeof fileSize === "number" && fileSize > MAX_AVATAR_BYTES)
    ) {
      return NextResponse.json(
        { success: false, message: "ছবির আকার সর্বোচ্চ ৫ মেগাবাইটের মধ্যে হতে হবে।" },
        { status: 400 }
      );
    }

    const authHeaders = {};
    const cookieHeader = request.headers.get("cookie");
    const authHeader = request.headers.get("authorization");
    const userRoleHeader = request.headers.get("x-user-role");
    const userIdHeader = request.headers.get("x-user-id");
    const userEmailHeader = request.headers.get("x-user-email");

    if (cookieHeader) authHeaders.cookie = cookieHeader;
    if (authHeader) authHeaders.authorization = authHeader;
    if (userRoleHeader) authHeaders["x-user-role"] = userRoleHeader;
    if (userIdHeader) authHeaders["x-user-id"] = userIdHeader;
    if (userEmailHeader) authHeaders["x-user-email"] = userEmailHeader;

    const cleanPublicId = sanitizeAvatarPublicId(fileName);
    const uploaded = await uploadToCloudinary({
      file: fileData,
      folder: "imadrasah/avatars",
      resourceType: "image",
      publicId: cleanPublicId,
      fileName: fileName || cleanPublicId,
      fileSize,
      authHeaders,
    });

    return NextResponse.json(
      {
        success: true,
        url: uploaded.url,
        publicId: uploaded.publicId || null,
        fileName: fileName || cleanPublicId,
        fileSize: uploaded.bytes || fileSize || null,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in POST /api/users/upload-avatar:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "প্রোফাইল ছবি আপলোড করতে ব্যর্থ হয়েছে।",
      },
      { status: 500 }
    );
  }
}
