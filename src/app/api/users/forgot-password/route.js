import { NextResponse } from "next/server";
import { getUsersCollection, getEmailVerificationsCollection } from "@/lib/db";
import { sendPasswordResetEmail } from "@/lib/mailer";

export const dynamic = "force-dynamic";

/**
 * POST /api/users/forgot-password
 * Sends a password reset OTP to user's registered email
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { email } = body || {};

    if (!email) {
      return NextResponse.json(
        { success: false, message: "অনুগ্রহ করে আপনার নিবন্ধিত ইমেইল ঠিকানা দিন।" },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();
    const usersCollection = getUsersCollection();

    const user = await usersCollection.findOne({ email: normalizedEmail });
    if (!user) {
      // Return 404
      return NextResponse.json(
        { success: false, message: "এই ইমেইল দিয়ে কোনো অ্যাকাউন্ট খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    const verificationsCollection = getEmailVerificationsCollection();

    await verificationsCollection.updateMany(
      { currentEmail: normalizedEmail, type: "password_reset", used: false },
      { $set: { used: true, invalidatedAt: new Date() } }
    );

    await verificationsCollection.insertOne({
      userId: user._id,
      currentEmail: normalizedEmail,
      otp,
      type: "password_reset",
      expiresAt,
      used: false,
      createdAt: new Date(),
    });

    await sendPasswordResetEmail({
      toEmail: normalizedEmail,
      otp,
      userName: user.name,
    });

    return NextResponse.json({
      success: true,
      message: `আপনার নিবন্ধিত ইমেইল (${normalizedEmail})-এ পাসওয়ার্ড রিসেট ওটিপি কোড পাঠানো হয়েছে।`,
    });
  } catch (error) {
    console.error("Forgot Password error:", error);
    return NextResponse.json(
      { success: false, message: "পাসওয়ার্ড রিসেট ওটিপি পাঠাতে ব্যর্থ হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}
