import { NextResponse } from "next/server";
import {
  getCourseEnrollmentsCollection,
  getEmailOtpsCollection,
  getUsersCollection,
  initEmailOtpsTTLIndex,
} from "@/lib/db";
import { verifyEmailServer } from "@/lib/email-verify-server";
import { verifyOtpHash } from "@/lib/otp-utils";
import { getAuthUser } from "@/lib/auth-helper";

export const dynamic = "force-dynamic";

const ENROLLMENT_OTP_PURPOSE = "course_enrollment";

/**
 * Checks whether the incoming request belongs to an authenticated user whose
 * email is already verified in Better Auth or MongoDB 'users' collection.
 */
async function hasVerifiedSessionForEmail(request, normalizedEmail) {
  try {
    // 1. Check Better Auth session if cookie present
    const { auth } = await import("@/lib/auth");
    const baSession = await auth.api
      .getSession({ headers: request.headers })
      .catch(() => null);
    if (
      baSession?.user?.email &&
      baSession.user.email.toLowerCase().trim() === normalizedEmail &&
      baSession.user.emailVerified
    ) {
      return { verified: true, userId: baSession.user.id || "" };
    }
  } catch {
    // Fall through to institutional session cookie check
  }

  try {
    const cookieUser = await getAuthUser(request);
    if (
      cookieUser?.email &&
      cookieUser.email.toLowerCase().trim() === normalizedEmail
    ) {
      const dbUser = await getUsersCollection().findOne(
        { email: normalizedEmail },
        { projection: { emailVerified: 1, _id: 1 } }
      );
      if (dbUser?.emailVerified === true) {
        return { verified: true, userId: dbUser._id.toString() };
      }
    }
  } catch {
    // Not verified via session
  }

  return { verified: false, userId: "" };
}

// GET /api/course-enrollments
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userEmail = searchParams.get("userEmail");
    const courseSlug = searchParams.get("courseSlug");
    const courseId = searchParams.get("courseId");
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const activeStudentsOnly = searchParams.get("activeStudentsOnly") === "true";

    const query = {};
    if (userEmail) query.userEmail = userEmail.toLowerCase().trim();
    if (courseId && courseSlug) {
      query.$or = [{ courseId: courseId.trim() }, { courseSlug: courseSlug.trim() }];
    } else if (courseId) {
      query.courseId = courseId.trim();
    } else if (courseSlug) {
      query.courseSlug = courseSlug.trim();
    }
    if (status) query.status = status;
    if (search) {
      const searchOr = [
        { userName: { $regex: search, $options: "i" } },
        { userEmail: { $regex: search, $options: "i" } },
        { courseTitle: { $regex: search, $options: "i" } },
        { studentId: { $regex: search, $options: "i" } },
        { country: { $regex: search, $options: "i" } },
      ];
      if (query.$or) {
        query.$and = [{ $or: query.$or }, { $or: searchOr }];
        delete query.$or;
      } else {
        query.$or = searchOr;
      }
    }

    const collection = getCourseEnrollmentsCollection();
    let enrollments = await collection
      .find(query)
      .sort({ appliedAt: -1 })
      .toArray();

    // Optionally exclude enrollments whose linked student account is marked inactive/suspended
    if (activeStudentsOnly && enrollments.length > 0) {
      const usersCol = getUsersCollection();
      const inactiveUsers = await usersCol
        .find(
          { status: { $in: ["inactive", "suspended"] } },
          { projection: { _id: 1, email: 1 } }
        )
        .toArray();
      const inactiveIdSet = new Set(inactiveUsers.map((u) => String(u._id)));
      const inactiveEmailSet = new Set(
        inactiveUsers
          .map((u) => String(u.email || "").toLowerCase().trim())
          .filter(Boolean)
      );
      enrollments = enrollments.filter((enr) => {
        const uid = enr.userId ? String(enr.userId) : "";
        const email = String(enr.userEmail || "").toLowerCase().trim();
        return !inactiveIdSet.has(uid) && !inactiveEmailSet.has(email);
      });
    }

    return NextResponse.json({
      success: true,
      count: enrollments.length,
      enrollments,
    });
  } catch (error) {
    console.error("Error in GET /api/course-enrollments:", error);
    return NextResponse.json(
      { success: false, message: "Error loading enrollments" },
      { status: 500 }
    );
  }
}

// POST /api/course-enrollments
// Saves enrollment ONLY after verifying either an authenticated emailVerified session
// OR a valid 6-digit OTP code stored in MongoDB 'email_otps'.
export async function POST(request) {
  try {
    const body = await request.json();
    const {
      userId,
      userName,
      userEmail,
      courseId,
      courseSlug,
      courseTitle,
      phone,
      fatherName,
      country,
      whatsapp,
      nationality,
      dateOfBirth,
      languagesUnderstood,
      preferredSchedule,
      preferredDays,
      otpCode,
    } = body || {};

    const cleanName = String(userName || "").trim();
    const cleanCourseId = courseId ? String(courseId).trim() : "";
    const cleanCourseSlug = courseSlug ? String(courseSlug).trim() : cleanCourseId;

    if (!cleanName) {
      return NextResponse.json(
        { success: false, message: "শিক্ষার্থীর পূর্ণ নাম আবশ্যক।" },
        { status: 400 }
      );
    }

    if (!userEmail || (!cleanCourseSlug && !cleanCourseId)) {
      return NextResponse.json(
        { success: false, message: "শিক্ষার্থীর বৈধ ইমেইল ও কোর্সের তথ্য আবশ্যক।" },
        { status: 400 }
      );
    }

    // 1. Server-side syntax + Gmail rules + DNS MX verification
    const emailVerification = await verifyEmailServer(userEmail);
    if (!emailVerification.isValid) {
      return NextResponse.json(
        {
          success: false,
          message:
            emailVerification.message ||
            "অনুগ্রহ করে একটি সঠিক ও বৈধ জিমেইল/ইমেইল ঠিকানা দিন।",
          reason: emailVerification.reason,
        },
        { status: 400 }
      );
    }

    const email = emailVerification.normalized;

    // 2. Enforce 6-digit OTP verification unless caller has an active emailVerified session matching this email
    const sessionCheck = await hasVerifiedSessionForEmail(request, email);
    let consumedOtpDocId = null;

    if (!sessionCheck.verified) {
      const cleanOtp = String(otpCode || "").trim();
      if (!/^\d{6}$/.test(cleanOtp)) {
        return NextResponse.json(
          {
            success: false,
            requiresOtp: true,
            message:
              "ভর্তি আবেদন চূড়ান্ত করতে অনুগ্রহ করে আপনার ইমেইলে পাঠানো ৬-ডিজিটের ওটিপি কোডটি প্রদান করুন।",
          },
          { status: 400 }
        );
      }

      await initEmailOtpsTTLIndex();
      const otpsCollection = getEmailOtpsCollection();
      const otpDoc = await otpsCollection.findOne({
        email,
        purpose: ENROLLMENT_OTP_PURPOSE,
      });

      if (!otpDoc || new Date(otpDoc.expiresAt).getTime() < Date.now()) {
        return NextResponse.json(
          {
            success: false,
            message:
              "যাচাইকরণ কোডটির মেয়াদ শেষ হয়ে গেছে। অনুগ্রহ করে পুনরায় কোড পাঠান।",
          },
          { status: 400 }
        );
      }

      const maxAttempts = otpDoc.maxAttempts || 5;
      if ((otpDoc.attempts || 0) >= maxAttempts) {
        return NextResponse.json(
          {
            success: false,
            message:
              "অতিরিক্ত ভুল চেষ্টার কারণে কোডটি বাতিল হয়েছে। অনুগ্রহ করে নতুন কোড পাঠান।",
          },
          { status: 429 }
        );
      }

      const isOtpValid = verifyOtpHash(
        email,
        cleanOtp,
        ENROLLMENT_OTP_PURPOSE,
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

      consumedOtpDocId = otpDoc._id;
    }

    // 3. Check if active pending or approved enrollment exists for this course (by courseId OR courseSlug)
    const collection = getCourseEnrollmentsCollection();
    const courseMatchConditions = [];
    if (cleanCourseId) courseMatchConditions.push({ courseId: cleanCourseId });
    if (cleanCourseSlug) courseMatchConditions.push({ courseSlug: cleanCourseSlug });

    const existing = await collection.findOne({
      userEmail: email,
      $or: courseMatchConditions,
      status: { $in: ["pending", "approved"] },
    });

    if (existing) {
      if (consumedOtpDocId) {
        await getEmailOtpsCollection()
          .deleteOne({ _id: consumedOtpDocId })
          .catch(() => {});
      }
      if (existing.status === "approved") {
        return NextResponse.json(
          {
            success: false,
            message: "আপনি ইতোমধ্যে এই কোর্সে ভর্তি রয়েছেন।",
            status: "approved",
            enrollment: existing,
          },
          { status: 400 }
        );
      }
      return NextResponse.json(
        {
          success: false,
          message: "এই কোর্সে আপনার একটি আবেদন ইতোমধ্যেই প্রক্রিয়াধীন রয়েছে।",
          status: "pending",
          enrollment: existing,
        },
        { status: 400 }
      );
    }

    const cleanUserId =
      (userId ? String(userId).trim() : "") || sessionCheck.userId || "";
    const now = new Date();
    const enrollmentDoc = {
      userId: cleanUserId,
      isGuest: !cleanUserId,
      userName: cleanName,
      userEmail: email,
      emailVerified: true,
      emailVerifiedByMx: true,
      verificationMethod: sessionCheck.verified ? "verified_session" : "email_otp",
      verifiedAt: now,
      phone: String(whatsapp || phone || "").trim(),
      courseId: cleanCourseId || cleanCourseSlug,
      courseSlug: cleanCourseSlug,
      courseTitle: courseTitle ? String(courseTitle).trim() : cleanCourseSlug,
      fatherName: fatherName ? String(fatherName).trim() : "",
      country: country ? String(country).trim() : "বাংলাদেশ",
      whatsapp: String(whatsapp || phone || "").trim(),
      nationality: nationality ? String(nationality).trim() : "বাংলাদেশী",
      dateOfBirth: dateOfBirth || "",
      languagesUnderstood: languagesUnderstood ? String(languagesUnderstood).trim() : "বাংলা",
      preferredSchedule: preferredSchedule ? String(preferredSchedule).trim() : "",
      preferredDays: preferredDays ? String(preferredDays).trim() : "",
      status: "pending",
      adminFeedback: "",
      appliedAt: now,
      updatedAt: now,
    };

    const result = await collection.insertOne(enrollmentDoc);

    // 4. Delete/consume OTP document once enrollment is persisted
    if (consumedOtpDocId) {
      await getEmailOtpsCollection()
        .deleteOne({ _id: consumedOtpDocId })
        .catch(() => {});
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "ইমেইল যাচাই ও কোর্সে ভর্তির আবেদন সফলভাবে জমা হয়েছে। অ্যাডমিন প্যানেল পর্যালোচনা করে শিক্ষার্থী আইডি সহ অনুমোদন প্রদান করবে।",
        enrollmentId: result.insertedId.toString(),
        enrollment: {
          ...enrollmentDoc,
          _id: result.insertedId.toString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in POST /api/course-enrollments:", error);
    return NextResponse.json(
      { success: false, message: "আবেদন জমা দিতে সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}
