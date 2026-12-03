import { NextResponse } from "next/server";
import {
  getUsersCollection,
  getEmailOtpsCollection,
  initEmailOtpsTTLIndex,
} from "@/lib/db";
import { verifyEmailServer } from "@/lib/email-verify-server";
import { generateSixDigitOtp, hashOtpCode } from "@/lib/otp-utils";
import { sendVerificationOtpEmail } from "@/lib/mailer";

export const dynamic = "force-dynamic";

const PURPOSE = "register";
const RESEND_COOLDOWN_MS = 60 * 1000;
const OTP_EXPIRY_MS = 10 * 60 * 1000;

/**
 * POST /api/auth/send-register-otp
 * Validates email + MX record, checks duplicate account, stores hashed 6-digit OTP in email_otps,
 * and emails the Bengali OTP verification code.
 */
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { name, email } = body || {};

    if (!email) {
      return NextResponse.json(
        { success: false, message: "অনুগ্রহ করে একটি বৈধ জিমেইল/ইমেইল ঠিকানা দিন।" },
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

    const normalizedEmail = emailCheck.normalized;
    const usersCollection = getUsersCollection();
    const existingUser = await usersCollection.findOne({ email: normalizedEmail });
    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "এই ইমেইল দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট তৈরি করা আছে। অনুগ্রহ করে লগইন করুন।",
        },
        { status: 409 }
      );
    }

    await initEmailOtpsTTLIndex();
    const otpsCollection = getEmailOtpsCollection();

    const existingOtp = await otpsCollection.findOne({
      email: normalizedEmail,
      purpose: PURPOSE,
    });

    if (existingOtp?.sentAt) {
      const elapsed = Date.now() - new Date(existingOtp.sentAt).getTime();
      if (elapsed < RESEND_COOLDOWN_MS) {
        const waitSec = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
        return NextResponse.json(
          {
            success: false,
            message: `পুনরায় কোড পাঠাতে অনুগ্রহ করে ${waitSec} সেকেন্ড অপেক্ষা করুন।`,
            retryAfterSeconds: waitSec,
          },
          { status: 429 }
        );
      }
    }

    const otp = generateSixDigitOtp();
    const otpHash = hashOtpCode(normalizedEmail, otp, PURPOSE);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + OTP_EXPIRY_MS);

    await otpsCollection.updateOne(
      { email: normalizedEmail, purpose: PURPOSE },
      {
        $set: {
          email: normalizedEmail,
          purpose: PURPOSE,
          otpHash,
          attempts: 0,
          maxAttempts: 5,
          sentAt: now,
          expiresAt,
          updatedAt: now,
        },
        $setOnInsert: {
          createdAt: now,
        },
      },
      { upsert: true }
    );

    const mailRes = await sendVerificationOtpEmail({
      toEmail: normalizedEmail,
      otp,
      userName: String(name || "").trim(),
      purpose: "email-verification",
      expiryMinutes: 10,
    });

    return NextResponse.json({
      success: true,
      message: mailRes?.simulated
        ? "৬-ডিজিটের যাচাইকরণ কোড তৈরি হয়েছে (ডেভেলপমেন্ট মোড — সার্ভার কনসোলে কোড দেখুন)।"
        : "আপনার ইমেইলে ৬-ডিজিটের যাচাইকরণ কোড পাঠানো হয়েছে। অনুগ্রহ করে ইনবক্স বা স্প্যাম ফোল্ডার দেখুন।",
      simulated: Boolean(mailRes?.simulated),
      expiresInSeconds: 600,
    });
  } catch (error) {
    console.error("Error in POST /api/auth/send-register-otp:", error);
    return NextResponse.json(
      {
        success: false,
        message: "যাচাইকরণ কোড পাঠাতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
      },
      { status: 500 }
    );
  }
}
