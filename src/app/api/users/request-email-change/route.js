import { NextResponse } from "next/server";
import { getUsersCollection, getEmailVerificationsCollection } from "@/lib/db";
import { verifyPassword } from "@/lib/auth-passwords";
import { sendOtpEmail } from "@/lib/mailer";

export const dynamic = "force-dynamic";

/**
 * POST /api/users/request-email-change
 * Generates 6-digit OTP and sends it via Nodemailer to the new email address
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { currentEmail, newEmail, currentPassword } = body || {};

    if (!currentEmail || !newEmail || !currentPassword) {
      return NextResponse.json(
        { success: false, message: "বর্তমান ইমেইল, নতুন ইমেইল এবং বর্তমান পাসওয়ার্ড আবশ্যক।" },
        { status: 400 }
      );
    }

    const normCurrent = currentEmail.toLowerCase().trim();
    const normNew = newEmail.toLowerCase().trim();

    if (normCurrent === normNew) {
      return NextResponse.json(
        { success: false, message: "নতুন ইমেইলটি আপনার বর্তমান ইমেইলের মতোই। দয়া করে ভিন্ন ইমেইল প্রদান করুন।" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normNew)) {
      return NextResponse.json(
        { success: false, message: "অনুগ্রহ করে একটি সঠিক নতুন ইমেইল ঠিকানা দিন।" },
        { status: 400 }
      );
    }

    const usersCollection = getUsersCollection();

    // 1. Verify user and password
    const user = await usersCollection.findOne({ email: normCurrent });
    if (!user) {
      return NextResponse.json(
        { success: false, message: "বর্তমান ব্যবহারকারী খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    if (!verifyPassword(currentPassword, user.password)) {
      return NextResponse.json(
        { success: false, message: "বর্তমান পাসওয়ার্ডটি সঠিক নয়।" },
        { status: 400 }
      );
    }

    // 2. Check if new email is already in use
    const duplicateUser = await usersCollection.findOne({ email: normNew });
    if (duplicateUser) {
      return NextResponse.json(
        { success: false, message: "এই নতুন ইমেইলটি ইতিমধ্যে অন্য একটি অ্যাকাউন্টে ব্যবহৃত হচ্ছে।" },
        { status: 409 }
      );
    }

    // 3. Generate 6-digit OTP code
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    const verificationsCollection = getEmailVerificationsCollection();

    // Invalidate previous active OTPs for this user
    await verificationsCollection.updateMany(
      { currentEmail: normCurrent, used: false },
      { $set: { used: true, invalidatedAt: new Date() } }
    );

    // Save new OTP record
    await verificationsCollection.insertOne({
      userId: user._id,
      currentEmail: normCurrent,
      newEmail: normNew,
      otp,
      type: "email_change",
      expiresAt,
      used: false,
      createdAt: new Date(),
    });

    // 4. Send email via Nodemailer
    await sendOtpEmail({
      toEmail: normNew,
      otp,
      userName: user.name,
    });

    return NextResponse.json({
      success: true,
      message: `নতুন ইমেইল (${normNew})-এ ৬ ডিজিটের ভেরিফিকেশন ওটিপি পাঠানো হয়েছে। অনুগ্রহ করে চেক করুন।`,
    });
  } catch (error) {
    console.error("Request Email Change error:", error);
    return NextResponse.json(
      { success: false, message: "ইমেইল পরিবর্তনের অনুরোধ পাঠাতে ব্যর্থ হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}
