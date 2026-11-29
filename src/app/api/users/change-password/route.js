import { NextResponse } from "next/server";
import { getUsersCollection } from "@/lib/db";
import { verifyPassword, hashPassword } from "@/lib/auth-passwords";

export const dynamic = "force-dynamic";

/**
 * POST /api/users/change-password
 * Verifies current password and updates to new password
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { email, currentPassword, newPassword } = body || {};

    if (!email || !currentPassword || !newPassword) {
      return NextResponse.json(
        { success: false, message: "সকল ঘর পূরণ করা আবশ্যক।" },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { success: false, message: "নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" },
        { status: 400 }
      );
    }

    const usersCollection = getUsersCollection();
    const normalizedEmail = email.toLowerCase().trim();

    const user = await usersCollection.findOne({ email: normalizedEmail });
    if (!user) {
      return NextResponse.json(
        { success: false, message: "ব্যবহারকারী খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    // Verify current password
    if (!verifyPassword(currentPassword, user.password)) {
      return NextResponse.json(
        { success: false, message: "আপনার বর্তমান পাসওয়ার্ডটি সঠিক নয়।" },
        { status: 400 }
      );
    }

    // Hash new password and save
    const hashed = hashPassword(newPassword);
    await usersCollection.updateOne(
      { email: normalizedEmail },
      { $set: { password: hashed, updatedAt: new Date() } }
    );

    return NextResponse.json({
      success: true,
      message: "পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে!",
    });
  } catch (error) {
    console.error("Change Password error:", error);
    return NextResponse.json(
      { success: false, message: "পাসওয়ার্ড পরিবর্তন করতে ব্যর্থ হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}
