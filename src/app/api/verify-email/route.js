import { NextResponse } from "next/server";
import { verifyEmailServer } from "@/lib/email-verify-server";

export const dynamic = "force-dynamic";

/**
 * POST /api/verify-email
 * Live server-side syntax + DNS MX record authenticity verification
 * Used by CourseApplyModal and Login form.
 */
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = body?.email || "";
    const result = await verifyEmailServer(email);

    return NextResponse.json(
      {
        success: true,
        isValid: result.isValid,
        normalized: result.normalized,
        isGmail: result.isGmail,
        reason: result.reason,
        suggestion: result.suggestion,
        message: result.message,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in POST /api/verify-email:", error);
    return NextResponse.json(
      {
        success: false,
        isValid: false,
        message: "ইমেইল যাচাই করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
      },
      { status: 500 }
    );
  }
}
