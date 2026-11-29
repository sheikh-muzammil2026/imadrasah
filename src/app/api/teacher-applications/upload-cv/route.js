import { NextResponse } from "next/server";
import { uploadToCloudinary } from "@/lib/cloudinary";

export const dynamic = "force-dynamic";

const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_PDF_DATA_URI_LENGTH = 7.2 * 1024 * 1024;

function sanitizePdfPublicId(fileName) {
  const base = String(fileName || "teacher-cv")
    .replace(/\.pdf$/i, "")
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 48);
  return `${base || "teacher_cv"}_${Date.now()}.pdf`;
}

// POST /api/teacher-applications/upload-cv (Public — called by Career form)
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { fileData, fileName, fileSize } = body;

    if (!fileData || typeof fileData !== "string") {
      return NextResponse.json(
        { success: false, message: "অনুগ্রহ করে একটি পিডিএফ (.pdf) ফাইল নির্বাচন করুন।" },
        { status: 400 }
      );
    }

    if (!fileData.startsWith("data:application/pdf;base64,")) {
      return NextResponse.json(
        { success: false, message: "শুধুমাত্র পিডিএফ (.pdf) ফাইল আপলোড করা যাবে।" },
        { status: 400 }
      );
    }

    if (
      fileData.length > MAX_PDF_DATA_URI_LENGTH ||
      (typeof fileSize === "number" && fileSize > MAX_PDF_BYTES)
    ) {
      return NextResponse.json(
        { success: false, message: "পিডিএফ ফাইলের আকার সর্বোচ্চ ৫ মেগাবাইটের মধ্যে হতে হবে।" },
        { status: 400 }
      );
    }

    const cleanPublicId = sanitizePdfPublicId(fileName);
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
        message: error.message || "সিভি পিডিএফ আপলোড করতে ব্যর্থ হয়েছে।",
      },
      { status: 500 }
    );
  }
}
