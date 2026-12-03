import { NextResponse } from "next/server";
import { getUsersCollection } from "@/lib/db";
import { verifyPassword } from "@/lib/auth-passwords";
import { verifyEmailServer } from "@/lib/email-verify-server";

export const dynamic = "force-dynamic";

/**
 * POST /api/auth/login
 * Authenticates user from MongoDB 'users' collection
 * Enforces server-side email syntax + DNS MX authenticity verification.
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password } = body || {};

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: "দয়া করে ইমেইল ও পাসওয়ার্ড প্রদান করুন।" },
        { status: 400 }
      );
    }

    const emailCheck = await verifyEmailServer(email);
    if (!emailCheck.isValid) {
      return NextResponse.json(
        {
          success: false,
          message:
            emailCheck.message ||
            "অনুগ্রহ করে একটি সঠিক ও বৈধ জিমেইল/ইমেইল ঠিকানা দিন।",
          reason: emailCheck.reason,
        },
        { status: 400 }
      );
    }

    const usersCollection = getUsersCollection();
    const normalizedEmail = emailCheck.normalized;

    const user = await usersCollection.findOne({ email: normalizedEmail });
    if (!user || !verifyPassword(password, user.password)) {
      return NextResponse.json(
        { success: false, message: "ভুল ইমেইল বা পাসওয়ার্ড। দয়া করে আবার চেষ্টা করুন।" },
        { status: 401 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "লগইন সফল হয়েছে!",
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role || "student",
          image: user.image || null,
          phone: user.phone || "",
          studentId: user.studentId || null,
          teacherId: user.teacherId || null,
          emailVerified: Boolean(user.emailVerified),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("API login error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "লগইন করতে ব্যর্থ হয়েছে। সার্ভার এরর।",
        error: error.message,
      },
      { status: 500 }
    );
  }
}
