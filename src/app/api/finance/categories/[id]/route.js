import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getFinanceCategoriesCollection } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-helper";

export const dynamic = "force-dynamic";

/**
 * PATCH /api/finance/categories/:id
 * Updates category details or active status
 */
export async function PATCH(request, { params }) {
  try {
    const user = await getAuthUser(request);
    if (!user || (user.role !== "admin" && user.role !== "super_admin" && user.role !== "accountant")) {
      return NextResponse.json(
        { success: false, message: "অননুমোদিত অনুরোধ।" },
        { status: 403 }
      );
    }

    const { id } = await params;
    if (!id) {
      return NextResponse.json(
        { success: false, message: "ক্যাটাগরি আইডি আবশ্যক।" },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { name, type, description, isActive } = body;

    const updateFields = { updatedAt: new Date() };
    if (typeof name === "string" && name.trim()) updateFields.name = name.trim();
    if (type === "income" || type === "expense") updateFields.type = type;
    if (typeof description === "string") updateFields.description = description.trim();
    if (typeof isActive === "boolean") updateFields.isActive = isActive;

    const collection = getFinanceCategoriesCollection();
    const filter = ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id };

    const result = await collection.updateOne(filter, { $set: updateFields });
    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, message: "ক্যাটাগরি খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "ক্যাটাগরি সফলভাবে আপডেট করা হয়েছে।",
    });
  } catch (error) {
    console.error("PATCH /api/finance/categories/:id error:", error);
    return NextResponse.json(
      { success: false, message: "ক্যাটাগরি আপডেট করতে সমস্যা হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/finance/categories/:id
 * Deletes a category
 */
export async function DELETE(request, { params }) {
  try {
    const user = await getAuthUser(request);
    if (!user || (user.role !== "admin" && user.role !== "super_admin")) {
      return NextResponse.json(
        { success: false, message: "শুধুমাত্র সুপার অ্যাডমিন বা অ্যাডমিন ক্যাটাগরি মুছে ফেলতে পারেন।" },
        { status: 403 }
      );
    }

    const { id } = await params;
    if (!id) {
      return NextResponse.json(
        { success: false, message: "ক্যাটাগরি আইডি আবশ্যক।" },
        { status: 400 }
      );
    }

    const collection = getFinanceCategoriesCollection();
    const filter = ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id };

    const result = await collection.deleteOne(filter);
    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, message: "ক্যাটাগরি পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "ক্যাটাগরি সফলভাবে মুছে ফেলা হয়েছে।",
    });
  } catch (error) {
    console.error("DELETE /api/finance/categories/:id error:", error);
    return NextResponse.json(
      { success: false, message: "ক্যাটাগরি মুছতে সমস্যা হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}
