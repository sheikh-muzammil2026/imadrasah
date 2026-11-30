import { NextResponse } from "next/server";
import { getFinanceCategoriesCollection, initFinanceCategories } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-helper";

export const dynamic = "force-dynamic";

/**
 * GET /api/finance/categories
 * Returns list of income and expense categories
 */
export async function GET(request) {
  try {
    await initFinanceCategories();
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type"); // "income" or "expense"

    const query = {};
    if (type && (type === "income" || type === "expense")) {
      query.type = type;
    }

    const collection = getFinanceCategoriesCollection();
    const categories = await collection
      .find(query)
      .sort({ type: 1, name: 1 })
      .toArray();

    return NextResponse.json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    console.error("GET /api/finance/categories error:", error);
    return NextResponse.json(
      { success: false, message: "ক্যাটাগরি তালিকা লোড করতে সমস্যা হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}

/**
 * POST /api/finance/categories
 * Creates a new financial category
 */
export async function POST(request) {
  try {
    const user = await getAuthUser(request);
    if (!user || (user.role !== "admin" && user.role !== "super_admin" && user.role !== "accountant")) {
      return NextResponse.json(
        { success: false, message: "অননুমোদিত অনুরোধ। শুধুমাত্র অ্যাডমিন বা অ্যাকাউন্ট্যান্ট ক্যাটাগরি তৈরি করতে পারেন।" },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { name, type, description = "" } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { success: false, message: "ক্যাটাগরির নাম আবশ্যক।" },
        { status: 400 }
      );
    }

    if (!type || (type !== "income" && type !== "expense")) {
      return NextResponse.json(
        { success: false, message: "সঠিক ক্যাটাগরি ধরণ (income অথবা expense) নির্বাচন করুন।" },
        { status: 400 }
      );
    }

    const collection = getFinanceCategoriesCollection();
    const existing = await collection.findOne({
      name: name.trim(),
      type,
    });

    if (existing) {
      return NextResponse.json(
        { success: false, message: "এই নামে ইতিমধ্যে একটি ক্যাটাগরি রয়েছে।" },
        { status: 409 }
      );
    }

    const newDoc = {
      name: name.trim(),
      type,
      description: description.trim(),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: user.name || user.email || "অ্যাডমিন",
    };

    const result = await collection.insertOne(newDoc);

    return NextResponse.json({
      success: true,
      message: "ক্যাটাগরি সফলভাবে তৈরি করা হয়েছে।",
      category: { ...newDoc, _id: result.insertedId },
    });
  } catch (error) {
    console.error("POST /api/finance/categories error:", error);
    return NextResponse.json(
      { success: false, message: "ক্যাটাগরি তৈরি করতে সমস্যা হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}
