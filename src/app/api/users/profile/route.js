import { NextResponse } from "next/server";
import { getUsersCollection } from "@/lib/db";
import { ObjectId } from "mongodb";

export const dynamic = "force-dynamic";

/**
 * GET /api/users/profile
 * Retrieves full user profile information
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");
    const id = searchParams.get("id");

    if (!email && !id) {
      return NextResponse.json(
        { success: false, message: "ইমেইল বা ব্যবহারকারী আইডি প্রদান করুন।" },
        { status: 400 }
      );
    }

    const usersCollection = getUsersCollection();
    const query = {};
    if (email) {
      query.email = email.toLowerCase().trim();
    } else if (id) {
      try {
        query._id = new ObjectId(id);
      } catch {
        query.id = id;
      }
    }

    const user = await usersCollection.findOne(query, {
      projection: { password: 0 },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "ব্যবহারকারী খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role || "student",
        image: user.image || null,
        phone: user.phone || "",
        bio: user.bio || "",
        designation: user.designation || "",
        address: user.address || "",
        gender: user.gender || "",
        studentId: user.studentId || null,
        teacherId: user.teacherId || null,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("GET Profile error:", error);
    return NextResponse.json(
      { success: false, message: "প্রোফাইল লোড করতে ব্যর্থ হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/users/profile
 * Updates basic profile details and avatar
 */
export async function PUT(request) {
  try {
    const body = await request.json();
    const { email, name, phone, bio, designation, address, gender, image } = body || {};

    if (!email) {
      return NextResponse.json(
        { success: false, message: "ইমেইল আবশ্যক।" },
        { status: 400 }
      );
    }

    const usersCollection = getUsersCollection();
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await usersCollection.findOne({ email: normalizedEmail });
    if (!existingUser) {
      return NextResponse.json(
        { success: false, message: "ব্যবহারকারী খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    const updateFields = {
      updatedAt: new Date(),
    };

    if (name !== undefined) updateFields.name = String(name).trim();
    if (phone !== undefined) updateFields.phone = String(phone).trim();
    if (bio !== undefined) updateFields.bio = String(bio).trim();
    if (designation !== undefined) updateFields.designation = String(designation).trim();
    if (address !== undefined) updateFields.address = String(address).trim();
    if (gender !== undefined) updateFields.gender = String(gender).trim();
    if (image !== undefined) updateFields.image = image ? String(image).trim() : null;

    await usersCollection.updateOne({ email: normalizedEmail }, { $set: updateFields });

    const updatedUser = await usersCollection.findOne(
      { email: normalizedEmail },
      { projection: { password: 0 } }
    );

    return NextResponse.json({
      success: true,
      message: "প্রোফাইল সফলভাবে আপডেট করা হয়েছে!",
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
    console.error("PUT Profile error:", error);
    return NextResponse.json(
      { success: false, message: "প্রোফাইল আপডেট করতে ব্যর্থ হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}
