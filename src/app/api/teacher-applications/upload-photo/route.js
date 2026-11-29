import { NextResponse } from "next/server";
import { uploadToCloudinary } from "@/lib/cloudinary";

export const dynamic = "force-dynamic";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_IMAGE_DATA_URI_LENGTH = 7.5 * 1024 * 1024;

const ALLOWED_IMAGE_MIMES = [
  "data:image/jpeg;base64,",
  "data:image/jpg;base64,",
  "data:image/png;base64,",
  "data:image/webp;base64,",
];

function sanitizeImagePublicId(fileName) {
  const base = String(fileName || "teacher-photo")
    .replace(/\.[a-zA-Z0-9]+$/, "")
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 48);
  return `${base || "teacher_photo"}_${Date.now()}`;
}

// POST /api/teacher-applications/upload-photo (Public — called by Teacher Application form)
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { fileData, fileName, fileSize } = body;

    if (!fileData || typeof fileData !== "string") {
      return NextResponse.json(
        { success: false, message: "অনুগ্রহ করে একটি ছবি (.jpg, .jpeg, .png, .webp) নির্বাচন করুন।" },
        { status: 400 }
      );
    }

    const isValidMime = ALLOWED_IMAGE_MIMES.some((mime) => fileData.startsWith(mime));
    if (!isValidMime) {
      return NextResponse.json(
        { success: false, message: "শুধুমাত্র .jpg, .jpeg, .png অথবা .webp ফরম্যাটের ছবি আপলোড করা যাবে।" },
        { status: 400 }
      );
    }

    if (
      fileData.length > MAX_IMAGE_DATA_URI_LENGTH ||
      (typeof fileSize === "number" && fileSize > MAX_IMAGE_BYTES)
    ) {
      return NextResponse.json(
        { success: false, message: "ছবির আকার সর্বোচ্চ ৫ মেগাবাইটের মধ্যে হতে হবে।" },
        { status: 400 }
      );
    }

    const cleanPublicId = sanitizeImagePublicId(fileName);
    const uploaded = await uploadToCloudinary({
      file: fileData,
      folder: "imadrasah/teacher-photos",
      resourceType: "image",
      publicId: cleanPublicId,
      fileName: fileName || cleanPublicId,
      fileSize,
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
    console.error("Error in POST /api/teacher-applications/upload-photo:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "প্রোফাইল ছবি আপলোড করতে ব্যর্থ হয়েছে।",
      },
      { status: 500 }
    );
  }
}
