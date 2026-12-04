import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { expressFetch } from "@/lib/express-server";

export const dynamic = "force-dynamic";

/**
 * Lightweight Better Auth -> Express Session Bridge.
 * Reads the verified Better Auth session on the Next.js origin and delegates
 * user lookup/upsert strictly to Express (`POST /api/auth/sync-session`).
 */
async function handleSync(request) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.email) {
      return NextResponse.json(
        {
          success: false,
          message: "সক্রিয় অথেনটিকেশন সেশন পাওয়া যায়নি। অনুগ্রহ করে আবার লগইন করুন।",
        },
        { status: 401 }
      );
    }

    let preferredRole = "student";
    let preferredName = "";
    let preferredImage = null;

    if (request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      if (body?.role === "teacher") preferredRole = "teacher";
      if (body?.name && typeof body.name === "string") preferredName = body.name.trim();
      if (body?.image && typeof body.image === "string") preferredImage = body.image.trim();
    }

    const result = await expressFetch("/api/auth/sync-session", {
      method: "POST",
      auth: false,
      body: JSON.stringify({
        email: session.user.email,
        name: preferredName || session.user.name || "",
        image: session.user.image || preferredImage || null,
        role: preferredRole,
        provider: session.user.image ? "google" : "email-otp",
      }),
    });

    if (!result.ok || !result.data?.success) {
      return NextResponse.json(
        result.data || {
          success: false,
          message: result.error || "সেশন সিঙ্ক করতে সমস্যা হয়েছে।",
        },
        { status: result.status || 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `স্বাগতম, ${result.data.user?.name || "ব্যবহারকারী"}! লগইন সফল হয়েছে।`,
      user: {
        ...result.data.user,
        emailVerified: true,
      },
    });
  } catch (error) {
    console.error("sync-session bridge error:", error);
    return NextResponse.json(
      { success: false, message: "সেশন সিঙ্ক করতে অভ্যন্তরীণ ত্রুটি হয়েছে।" },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  return handleSync(request);
}

export async function POST(request) {
  return handleSync(request);
}
