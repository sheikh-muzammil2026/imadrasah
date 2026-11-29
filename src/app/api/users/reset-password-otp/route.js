import { NextResponse } from "next/server";
import { getUsersCollection, getEmailVerificationsCollection } from "@/lib/db";
import { hashPassword } from "@/lib/auth-passwords";

export const dynamic = "force-dynamic";

/**
 * POST /api/users/reset-password-otp
 * Verifies OTP and resets password
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { email, otp, newPassword } = body || {};

    if (!email || !otp || !newPassword) {
      return NextResponse.json(
        { success: false, message: "ইমেইল, ওটিপি কোড এবং নতুন পাসওয়ার্ড আবশ্যক।" },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { success: false, message: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();
    const cleanOtp = String(otp).trim();

    const verificationsCollection = getEmailVerificationsCollection();
    const now = new Date();

    const record = await verificationsCollection.findOne({
      currentEmail: normalizedEmail,
      otp: cleanOtp,
      type: "password_reset",
      used: false,
      expiresAt: { $gt: now },
    });

    if (!record) {
      return NextResponse.json(
        { success: false, message: "ভুল ওটিপি কোড অথবা ওটিপির মেয়াদ শেষ হয়ে গেছে।" },
        { status: 400 }
      );
    }

    const usersCollection = getUsersCollection();
    const hashedPassword = hashPassword(newPassword);

    await usersCollection.updateOne(
      { email: normalizedEmail },
      { $set: { password: hashedPassword, updatedAt: new Date() } }
    );

    await verificationsCollection.updateOne(
      { _id: record._id },
      { $set: { used: true, verifiedAt: new Date() } }
    );

    return NextResponse.json({
      success: true,
      message: "পাসওয়ার্ড সফলভাবে রিসেট করা হয়েছে! আপনি এখন নতুন পাসওয়ার্ড দিয়ে লগইন করতে পারেন।",
    });
  } catch (error) {
    console.error("Reset Password OTP error:", error);
    return NextResponse.json(
      { success: false, message: "পাসওয়ার্ড রিসেট করতে ব্যর্থ হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}
