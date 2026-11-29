import { NextResponse } from "next/server";
import { getGalleryCollection } from "@/lib/db";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { normalizeVideoUrl } from "@/lib/media-utils";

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

  const isAdmin = role === "admin" || role === "super_admin";
  return {
    isAdmin,
    role,
    userEmail,
    userId,
    authHeaders: {
      "x-user-role": role,
      "x-user-email": userEmail,
      "x-user-id": String(userId || ""),
    },
  };
}

// GET /api/gallery (Public)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const category = searchParams.get("category");

    const query = {};
    if (type && ["image", "video"].includes(type)) {
      query.type = type;
    }
    if (category && category !== "all") {
      query.category = category;
    }

    const collection = getGalleryCollection();
    const items = await collection.find(query).sort({ createdAt: -1 }).toArray();

    return NextResponse.json({
      success: true,
      count: items.length,
      items,
    });
  } catch (error) {
    console.error("Error in GET /api/gallery:", error);
    return NextResponse.json(
      { success: false, message: "গ্যালারি লোড করতে সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}

// POST /api/gallery (Admin / Super Admin only)
export async function POST(request) {
  try {
    const auth = extractAdminContext(request);
    if (!auth.isAdmin) {
      return NextResponse.json(
        {
          success: false,
          message: "অ্যাক্সেস অস্বীকৃত: শুধুমাত্র অ্যাডমিন বা সুপার অ্যাডমিন গ্যালারিতে আইটেম যুক্ত করতে পারবেন।",
        },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const {
      type,
      title,
      category,
      description,
      url,
      publicId,
      videoUrl,
      fileData,
    } = body;

    if (!type || !["image", "video"].includes(type)) {
      return NextResponse.json(
        { success: false, message: "মিডিয়ার ধরন অবশ্যই 'image' অথবা 'video' হতে হবে।" },
        { status: 400 }
      );
    }

    const cleanTitle = typeof title === "string" ? title.trim() : "";
    const cleanCategory =
      typeof category === "string" && category.trim() ? category.trim() : "সাধারণ";
    const cleanDescription =
      typeof description === "string" ? description.trim() : "";

    let galleryDoc;

    if (type === "image") {
      let finalUrl = typeof url === "string" ? url.trim() : "";
      let finalPublicId = typeof publicId === "string" ? publicId.trim() : "";

      if (!finalUrl && typeof fileData === "string" && fileData.startsWith("data:image/")) {
        if (fileData.length > MAX_IMAGE_DATA_URI_LENGTH) {
          return NextResponse.json(
            { success: false, message: "ছবির আকার সর্বোচ্চ ৮ মেগাবাইটের মধ্যে হতে হবে।" },
            { status: 400 }
          );
        }

        const uploaded = await uploadToCloudinary({
          file: fileData,
          folder: "imadrasah/gallery",
          resourceType: "image",
          authHeaders: auth.authHeaders,
        });
        finalUrl = uploaded.url;
        finalPublicId = uploaded.publicId || "";
      }

      if (!finalUrl) {
        return NextResponse.json(
          { success: false, message: "অনুগ্রহ করে ছবি আপলোড করুন অথবা ছবির লিংক প্রদান করুন।" },
          { status: 400 }
        );
      }

      galleryDoc = {
        type: "image",
        title: cleanTitle || "প্রতিষ্ঠানের ছবি",
        category: cleanCategory,
        description: cleanDescription,
        url: finalUrl,
        publicId: finalPublicId || null,
        createdBy: auth.userEmail || "admin",
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    } else {
      const normalized = normalizeVideoUrl(videoUrl || url);
      if (!normalized.valid) {
        return NextResponse.json(
          { success: false, message: normalized.message },
          { status: 400 }
        );
      }

      galleryDoc = {
        type: "video",
        title:
          cleanTitle ||
          (normalized.provider === "youtube" ? "YouTube ভিডিও" : "Facebook ভিডিও"),
        category: cleanCategory,
        description: cleanDescription,
        provider: normalized.provider,
        url: normalized.sourceUrl,
        embedUrl: normalized.embedUrl,
        thumbnailUrl: normalized.thumbnailUrl || "",
        publicId: null,
        createdBy: auth.userEmail || "admin",
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }

    const collection = getGalleryCollection();
    const result = await collection.insertOne(galleryDoc);
    const createdItem = { ...galleryDoc, _id: result.insertedId };

    return NextResponse.json(
      {
        success: true,
        message:
          type === "image"
            ? "ছবি সফলভাবে গ্যালারিতে যুক্ত হয়েছে!"
            : "ভিডিও সফলভাবে গ্যালারিতে যুক্ত হয়েছে!",
        item: createdItem,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in POST /api/gallery:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "গ্যালারি আইটেম সংরক্ষণ করতে সমস্যা হয়েছে।",
      },
      { status: 500 }
    );
  }
}
