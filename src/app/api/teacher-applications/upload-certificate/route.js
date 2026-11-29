import { NextResponse } from "next/server";
import { uploadToCloudinary } from "@/lib/cloudinary";

export const dynamic = "force-dynamic";

const MAX_CERT_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_CERT_DATA_URI_LENGTH = 14.5 * 1024 * 1024;

function sanitizeDocPublicId(fileName, isPdf) {
  const base = String(fileName || "certificate")
    .replace(/\.[a-zA-Z0-9]+$/, "")
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 48);
  const ext = isPdf ? ".pdf" : "";
  return `${base || "certificate"}_${Date.now()}${ext}`;
}

// POST /api/teacher-applications/upload-certificate (Public — called by Teacher Application form)
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { fileData, fileName, fileSize } = body;

    if (!fileData || typeof fileData !== "string") {
      return NextResponse.json(
        { success: false, message: "অনুগ্রহ করে একটি সনদপত্র বা ইজাযত ফাইল (.pdf, .jpg, .png) নির্বাচন করুন।" },
        { status: 400 }
      );
    }

    const isPdf =
      fileData.startsWith("data:application/pdf;base64,") ||
      String(fileName).toLowerCase().endsWith(".pdf");

    const isImage = [
      "data:image/jpeg;base64,",
      "data:image/jpg;base64,",
      "data:image/png;base64,",
      "data:image/webp;base64,",
    ].some((mime) => fileData.startsWith(mime));

    if (!isPdf && !isImage) {
      return NextResponse.json(
        { success: false, message: "শুধুমাত্র .pdf, .jpg, .jpeg, অথবা .png ফরম্যাটের সনদপত্র আপলোড করা যাবে।" },
        { status: 400 }
      );
    }

    if (
      fileData.length > MAX_CERT_DATA_URI_LENGTH ||
      (typeof fileSize === "number" && fileSize > MAX_CERT_BYTES)
    ) {
      return NextResponse.json(
        { success: false, message: "সনদপত্র ফাইলের আকার সর্বোচ্চ ১০ মেগাবাইটের মধ্যে হতে হবে।" },
        { status: 400 }
      );
    }

    const cleanPublicId = sanitizeDocPublicId(fileName, isPdf);
    const uploaded = await uploadToCloudinary({
      file: fileData,
      folder: "imadrasah/teacher-certificates",
      resourceType: isPdf ? "raw" : "image",
      publicId: cleanPublicId,
      accessMode: isPdf ? "public" : undefined,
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
        resourceType: isPdf ? "raw" : "image",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in POST /api/teacher-applications/upload-certificate:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "সনদপত্র আপলোড করতে ব্যর্থ হয়েছে।",
      },
      { status: 500 }
    );
  }
}
