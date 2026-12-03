import { NextResponse } from "next/server";
import {
  getUsersCollection,
  getEmailOtpsCollection,
  initEmailOtpsTTLIndex,
} from "@/lib/db";
import { hashPassword } from "@/lib/auth-passwords";
import { verifyEmailServer } from "@/lib/email-verify-server";
import { verifyOtpHash } from "@/lib/otp-utils";

export const dynamic = "force-dynamic";

const REGISTER_OTP_PURPOSE = "register";

/**
 * POST /api/auth/register
 * Verifies email syntax + DNS MX + 6-digit OTP code from email_otps,
 * then persists verified user into MongoDB 'users' collection.
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, password, role, image, otpCode } = body || {};

    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, message: "নাম, ইমেইল এবং পাসওয়ার্ড আবশ্যক।" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" },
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

    // Enforce 6-digit OTP verification before creating the account
    const cleanOtp = String(otpCode || "").trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      return NextResponse.json(
        {
          success: false,
          message: "অনুগ্রহ করে আপনার ইমেইলে পাঠানো ৬-ডিজিটের যাচাইকরণ কোডটি প্রদান করুন।",
        },
        { status: 400 }
      );
    }

    await initEmailOtpsTTLIndex();
    const otpsCollection = getEmailOtpsCollection();
    const otpDoc = await otpsCollection.findOne({
      email: normalizedEmail,
      purpose: REGISTER_OTP_PURPOSE,
    });

    if (!otpDoc || new Date(otpDoc.expiresAt).getTime() < Date.now()) {
      return NextResponse.json(
        {
          success: false,
          message: "যাচাইকরণ কোডটির মেয়াদ শেষ হয়ে গেছে। অনুগ্রহ করে নতুন কোড পাঠান।",
        },
        { status: 400 }
      );
    }

    const maxAttempts = otpDoc.maxAttempts || 5;
    if ((otpDoc.attempts || 0) >= maxAttempts) {
      return NextResponse.json(
        {
          success: false,
          message: "অতিরিক্ত ভুল চেষ্টার কারণে কোডটি বাতিল হয়েছে। অনুগ্রহ করে নতুন কোড পাঠান।",
        },
        { status: 429 }
      );
    }

    const isOtpValid = verifyOtpHash(
      normalizedEmail,
      cleanOtp,
      REGISTER_OTP_PURPOSE,
      otpDoc.otpHash
    );

    if (!isOtpValid) {
      const nextAttempts = (otpDoc.attempts || 0) + 1;
      await otpsCollection.updateOne(
        { _id: otpDoc._id },
        { $set: { attempts: nextAttempts, updatedAt: new Date() } }
      );
      const remaining = Math.max(0, maxAttempts - nextAttempts);
      return NextResponse.json(
        {
          success: false,
          message:
            remaining > 0
              ? `ভুল যাচাইকরণ কোড। আরও ${remaining} বার চেষ্টা করতে পারবেন।`
              : "অতিরিক্ত ভুল চেষ্টার কারণে কোডটি বাতিল হয়েছে। অনুগ্রহ করে নতুন কোড পাঠান।",
        },
        { status: 400 }
      );
    }

    const usersCollection = getUsersCollection();

    // Check duplicate email
    const existing = await usersCollection.findOne({ email: normalizedEmail });
    if (existing) {
      return NextResponse.json(
        { success: false, message: "এই ইমেইল দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট তৈরি করা আছে।" },
        { status: 409 }
      );
    }

    // Only allow student or teacher via public registration
    const safeRole = role === "teacher" ? "teacher" : "student";

    // Hash password & insert into 'users' collection with emailVerified: true
    const hashedPassword = hashPassword(password);
    const now = new Date();
    const newUser = {
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: safeRole,
      image: image ? String(image).trim() : null,
      emailVerified: true,
      verifiedAt: now,
      status: "active",
      createdAt: now,
      updatedAt: now,
    };

    const result = await usersCollection.insertOne(newUser);

    // Consume OTP record once registration succeeds
    await otpsCollection.deleteOne({ _id: otpDoc._id }).catch(() => {});

    return NextResponse.json(
      {
        success: true,
        message: "ইমেইল যাচাই ও নিবন্ধন সফলভাবে সম্পন্ন হয়েছে!",
        user: {
          id: result.insertedId.toString(),
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          image: newUser.image,
          emailVerified: true,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("API register error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "নিবন্ধন সম্পন্ন করতে ব্যর্থ হয়েছে। সার্ভার এরর।",
        error: error.message,
      },
      { status: 500 }
    );
  }
}
