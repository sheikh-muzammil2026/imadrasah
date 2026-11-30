import { NextResponse } from "next/server";
import { uploadToCloudinary } from "@/lib/cloudinary";

export const dynamic = "force-dynamic";

const MAX_CV_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_CV_DATA_URI_LENGTH = 7.5 * 1024 * 1024;

const ALLOWED_MIME_PREFIXES = [
  "data:application/pdf;base64,",
  "data:application/msword;base64,",
  "data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,",
  "data:application/octet-stream;base64,",
];

function sanitizeCvPublicId(fileName) {
  const extMatch = String(fileName || "").match(/\.(pdf|docx?)$/i);
  const ext = extMatch ? extMatch[0].toLowerCase() : ".pdf";
  const base = String(fileName || "teacher-cv")
    .replace(/\.(pdf|docx?)$/i, "")
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 48);
  return `${base || "teacher_cv"}_${Date.now()}${ext}`;
}

// POST /api/teacher-applications/upload-cv (Public — called by Career form)
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { fileData, fileName, fileSize } = body;

    if (!fileData || typeof fileData !== "string") {
      return NextResponse.json(
        { success: false, message: "অনুগ্রহ করে একটি সিভি (.pdf, .doc, .docx) ফাইল নির্বাচন করুন।" },
        { status: 400 }
      );
    }

    const hasAllowedMime = ALLOWED_MIME_PREFIXES.some((prefix) => fileData.startsWith(prefix));
    const hasAllowedExt = /\.(pdf|docx?)$/i.test(String(fileName || ""));

    if (!hasAllowedMime && !hasAllowedExt) {
      return NextResponse.json(
        { success: false, message: "শুধুমাত্র পিডিএফ (.pdf) অথবা ওয়ার্ড (.doc, .docx) ফাইল আপলোড করা যাবে।" },
        { status: 400 }
      );
    }

    if (
      fileData.length > MAX_CV_DATA_URI_LENGTH ||
      (typeof fileSize === "number" && fileSize > MAX_CV_BYTES)
    ) {
      return NextResponse.json(
        { success: false, message: "সিভি ফাইলের আকার সর্বোচ্চ ৫ মেগাবাইটের মধ্যে হতে হবে।" },
        { status: 400 }
      );
    }

    const cleanPublicId = sanitizeCvPublicId(fileName);
    const uploaded = await uploadToCloudinary({
      file: fileData,
      folder: "imadrasah/teacher-cvs",
      resourceType: "raw",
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
    console.error("Error in POST /api/teacher-applications/upload-cv:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "সিভি ফাইল আপলোড করতে ব্যর্থ হয়েছে।",
      },
      { status: 500 }
    );
  }
}
