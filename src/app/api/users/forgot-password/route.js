import { NextResponse } from "next/server";
import { getUsersCollection, getEmailVerificationsCollection } from "@/lib/db";
import { sendPasswordResetEmail } from "@/lib/mailer";
import { verifyEmailServer } from "@/lib/email-verify-server";
import { generateSixDigitOtp } from "@/lib/otp-utils";

export const dynamic = "force-dynamic";

/**
 * POST /api/users/forgot-password
 * Validates email + MX record, generates a secure 6-digit OTP, stores it in
 * email_verifications (15-min expiry), and sends the reset email via Nodemailer/SMTP.
 */
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { email } = body || {};

    if (!email) {
      return NextResponse.json(
        { success: false, message: "অনুগ্রহ করে আপনার নিবন্ধিত ইমেইল ঠিকানা দিন।" },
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
        },
        { status: 400 }
      );
    }

    const normalizedEmail = emailCheck.normalized;
    const usersCollection = getUsersCollection();

    const user = await usersCollection.findOne({ email: normalizedEmail });
    if (!user) {
      return NextResponse.json(
        { success: false, message: "এই ইমেইল দিয়ে কোনো অ্যাকাউন্ট খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    const otp = generateSixDigitOtp();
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

    const mailRes = await sendPasswordResetEmail({
      toEmail: normalizedEmail,
      otp,
      userName: user.name,
    });

    return NextResponse.json({
      success: true,
      simulated: Boolean(mailRes?.simulated),
      message: mailRes?.simulated
        ? `পাসওয়ার্ড রিসেট কোড তৈরি হয়েছে (${normalizedEmail}) — ডেভেলপমেন্ট মোডে সার্ভার কনসোলে কোড দেখুন।`
        : `আপনার নিবন্ধিত ইমেইল (${normalizedEmail})-এ ৬-ডিজিটের পাসওয়ার্ড রিসেট কোড পাঠানো হয়েছে।`,
    });
  } catch (error) {
    console.error("Forgot Password error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "পাসওয়ার্ড রিসেট ওটিপি পাঠাতে ব্যর্থ হয়েছে। অনুগ্রহ করে পরে আবার চেষ্টা করুন।",
        error: error.message,
      },
      { status: 500 }
    );
  }
}
