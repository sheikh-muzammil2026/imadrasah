import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getUsersCollection } from "@/lib/db";

export const dynamic = "force-dynamic";

async function handleSync(request) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.email) {
      return NextResponse.json(
        {
          success: false,
          message: "সক্রিয় অথেনটিকেশন সেশন পাওয়া যায়নি। অনুগ্রহ করে আবার লগইন করুন।",
        },
        { status: 401 }
      );
    }

    let preferredRole = "student";
    let preferredName = "";
    let preferredImage = null;

    if (request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      // Only allow student or teacher on self-registration; never elevate to admin/super_admin
      if (body?.role === "teacher") {
        preferredRole = "teacher";
      }
      if (body?.name && typeof body.name === "string") {
        preferredName = body.name.trim();
      }
      if (body?.image && typeof body.image === "string") {
        preferredImage = body.image.trim();
      }
    }

    const normalizedEmail = session.user.email.toLowerCase().trim();
    const usersCollection = getUsersCollection();
    const existingUser = await usersCollection.findOne({ email: normalizedEmail });

    if (existingUser) {
      if (existingUser.status === "suspended") {
        return NextResponse.json(
          {
            success: false,
            message: "আপনার অ্যাকাউন্টটি সাময়িকভাবে স্থগিত করা হয়েছে। অ্যাডমিনের সাথে যোগাযোগ করুন।",
          },
          { status: 403 }
        );
      }

      const updateFields = {
        emailVerified: true,
        updatedAt: new Date(),
      };
      if (!existingUser.image && (session.user.image || preferredImage)) {
        updateFields.image = session.user.image || preferredImage;
      }

      await usersCollection.updateOne(
        { _id: existingUser._id },
        { $set: updateFields }
      );

      return NextResponse.json({
        success: true,
        message: `স্বাগতম, ${existingUser.name}! লগইন সফল হয়েছে।`,
        user: {
          id: existingUser._id.toString(),
          name: existingUser.name,
          email: existingUser.email,
          role: (existingUser.role || "student").toLowerCase(),
          image: updateFields.image || existingUser.image || null,
          phone: existingUser.phone || "",
          studentId: existingUser.studentId || null,
          teacherId: existingUser.teacherId || null,
          emailVerified: true,
        },
      });
    }

    // New user via Google OAuth or Better Auth Email OTP -> default 'student' (or 'teacher' if selected on register)
    const derivedName =
      preferredName ||
      session.user.name ||
      normalizedEmail.split("@")[0] ||
      "শিক্ষার্থী";

    const newUserDoc = {
      name: derivedName,
      email: normalizedEmail,
      role: preferredRole,
      image: session.user.image || preferredImage || null,
      phone: "",
      emailVerified: true,
      authProvider: session.user.image ? "google" : "email-otp",
      betterAuthUserId: session.user.id || "",
      status: "active",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const insertResult = await usersCollection.insertOne(newUserDoc);

    return NextResponse.json(
      {
        success: true,
        message: `স্বাগতম, ${newUserDoc.name}! আপনার অ্যাকাউন্ট সফলভাবে যুক্ত হয়েছে।`,
        user: {
          id: insertResult.insertedId.toString(),
          name: newUserDoc.name,
          email: newUserDoc.email,
          role: newUserDoc.role,
          image: newUserDoc.image,
          phone: "",
          studentId: null,
          teacherId: null,
          emailVerified: true,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in /api/auth/sync-session:", error);
    return NextResponse.json(
      {
        success: false,
        message: "সেশন সিঙ্ক করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
      },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  return handleSync(request);
}

export async function POST(request) {
  return handleSync(request);
}
