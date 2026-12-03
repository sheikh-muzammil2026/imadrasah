import { NextResponse } from "next/server";
import {
  getCourseEnrollmentsCollection,
  getEmailOtpsCollection,
  initEmailOtpsTTLIndex,
} from "@/lib/db";
import { verifyEmailServer } from "@/lib/email-verify-server";
import { generateSixDigitOtp, hashOtpCode } from "@/lib/otp-utils";
import { sendVerificationOtpEmail } from "@/lib/mailer";

export const dynamic = "force-dynamic";

const PURPOSE = "course_enrollment";
const RESEND_COOLDOWN_MS = 60 * 1000;
const OTP_EXPIRY_MS = 10 * 60 * 1000;

/**
 * POST /api/course-enrollments/send-otp
 * Validates applicant email (syntax + Gmail 6-30 rule + DNS MX), checks duplicate enrollment,
 * stores a salted SHA-256 6-digit OTP in MongoDB 'email_otps' (10-min TTL), and sends Bengali OTP email.
 */
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { userName, userEmail, courseId, courseSlug, courseTitle } = body || {};

    const cleanName = String(userName || "").trim();
    const cleanCourseId = courseId ? String(courseId).trim() : "";
    const cleanCourseSlug = courseSlug ? String(courseSlug).trim() : cleanCourseId;

    if (!cleanName) {
      return NextResponse.json(
        { success: false, message: "শিক্ষার্থীর পূর্ণ নাম আবশ্যক।" },
        { status: 400 }
      );
    }

    if (!userEmail || (!cleanCourseId && !cleanCourseSlug)) {
      return NextResponse.json(
        { success: false, message: "বৈধ জিমেইল/ইমেইল ঠিকানা ও কোর্সের তথ্য আবশ্যক।" },
        { status: 400 }
      );
    }

    // Server-side syntax + Gmail rules + DNS MX verification
    const emailCheck = await verifyEmailServer(userEmail);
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

    // Check duplicate enrollment BEFORE sending an OTP email
    const enrollmentsCollection = getCourseEnrollmentsCollection();
    const courseMatchConditions = [];
    if (cleanCourseId) courseMatchConditions.push({ courseId: cleanCourseId });
    if (cleanCourseSlug) courseMatchConditions.push({ courseSlug: cleanCourseSlug });

    const existingEnrollment = await enrollmentsCollection.findOne({
      userEmail: normalizedEmail,
      $or: courseMatchConditions,
      status: { $in: ["pending", "approved"] },
    });

    if (existingEnrollment) {
      if (existingEnrollment.status === "approved") {
        return NextResponse.json(
          {
            success: false,
            message: "আপনি ইতোমধ্যে এই কোর্সে ভর্তি রয়েছেন।",
            status: "approved",
            enrollment: existingEnrollment,
          },
          { status: 400 }
        );
      }
      return NextResponse.json(
        {
          success: false,
          message: "এই কোর্সে আপনার একটি আবেদন ইতোমধ্যেই প্রক্রিয়াধীন রয়েছে।",
          status: "pending",
          enrollment: existingEnrollment,
        },
        { status: 400 }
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
          courseId: cleanCourseId || cleanCourseSlug,
          courseSlug: cleanCourseSlug,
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
      userName: cleanName,
      purpose: PURPOSE,
      courseTitle: String(courseTitle || "").trim(),
      expiryMinutes: 10,
    });

    return NextResponse.json({
      success: true,
      message: mailRes?.simulated
        ? "৬-ডিজিটের যাচাইকরণ কোড তৈরি হয়েছে (ডেভেলপমেন্ট মোড — সার্ভার কনসোলে কোড দেখুন)।"
        : "আপনার ইমেইলে ৬-ডিজিটের যাচাইকরণ কোড পাঠানো হয়েছে। কোডটি দিয়ে ভর্তি আবেদন চূড়ান্ত করুন।",
      simulated: Boolean(mailRes?.simulated),
      expiresInSeconds: 600,
    });
  } catch (error) {
    console.error("Error in POST /api/course-enrollments/send-otp:", error);
    return NextResponse.json(
      {
        success: false,
        message: "যাচাইকরণ কোড পাঠাতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
      },
      { status: 500 }
    );
  }
}
