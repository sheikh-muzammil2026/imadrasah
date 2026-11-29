import { NextResponse } from "next/server";
import { getUsersCollection, getEmailVerificationsCollection } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * POST /api/users/verify-email-change
 * Validates 6-digit OTP and updates user's email address
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { currentEmail, newEmail, otp } = body || {};

    if (!currentEmail || !newEmail || !otp) {
      return NextResponse.json(
        { success: false, message: "বর্তমান ইমেইল, নতুন ইমেইল এবং ওটিপি কোড আবশ্যক।" },
        { status: 400 }
      );
    }

    const normCurrent = currentEmail.toLowerCase().trim();
    const normNew = newEmail.toLowerCase().trim();
    const cleanOtp = String(otp).trim();

    const verificationsCollection = getEmailVerificationsCollection();
    const now = new Date();

    // Find active verification matching criteria
    const verification = await verificationsCollection.findOne({
      currentEmail: normCurrent,
      newEmail: normNew,
      otp: cleanOtp,
      used: false,
      expiresAt: { $gt: now },
    });

    if (!verification) {
      return NextResponse.json(
        {
          success: false,
          message: "ভুল ওটিপি কোড অথবা ওটিপির মেয়াদ শেষ হয়ে গেছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
        },
        { status: 400 }
      );
    }

    const usersCollection = getUsersCollection();

    // Check again if new email was claimed in the meantime
    const duplicate = await usersCollection.findOne({ email: normNew });
    if (duplicate && duplicate._id.toString() !== verification.userId?.toString()) {
      return NextResponse.json(
        { success: false, message: "এই নতুন ইমেইলটি ইতিমধ্যে অন্য একটি অ্যাকাউন্টে সংযুক্ত করা হয়েছে।" },
        { status: 409 }
      );
    }

    // Update user's email
    await usersCollection.updateOne(
      { email: normCurrent },
      { $set: { email: normNew, updatedAt: new Date() } }
    );

    // Mark OTP record as used
    await verificationsCollection.updateOne(
      { _id: verification._id },
      { $set: { used: true, verifiedAt: new Date() } }
    );

    const updatedUser = await usersCollection.findOne(
      { email: normNew },
      { projection: { password: 0 } }
    );

    return NextResponse.json({
      success: true,
      message: "আপনার ইমেইল ঠিকানা সফলভাবে পরিবর্তন করা হয়েছে!",
      user: {
        id: updatedUser._id.toString(),
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role || "student",
        image: updatedUser.image || null,
        phone: updatedUser.phone || "",
        bio: updatedUser.bio || "",
        designation: updatedUser.designation || "",
        address: updatedUser.address || "",
        gender: updatedUser.gender || "",
        studentId: updatedUser.studentId || null,
        teacherId: updatedUser.teacherId || null,
      },
    });
  } catch (error) {
    console.error("Verify Email Change error:", error);
    return NextResponse.json(
      { success: false, message: "ইমেইল ভেরিফিকেশন সম্পন্ন করতে ব্যর্থ হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}
