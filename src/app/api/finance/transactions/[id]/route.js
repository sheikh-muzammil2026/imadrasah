import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getFinanceTransactionsCollection } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-helper";

export const dynamic = "force-dynamic";

/**
 * GET /api/finance/transactions/:id
 * Fetches single transaction details for voucher viewing
 */
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json(
        { success: false, message: "লেনদেন আইডি আবশ্যক।" },
        { status: 400 }
      );
    }

    const collection = getFinanceTransactionsCollection();
    const filter = ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id };

    const transaction = await collection.findOne(filter);
    if (!transaction) {
      return NextResponse.json(
        { success: false, message: "লেনদেন রেকর্ড পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      transaction,
    });
  } catch (error) {
    console.error("GET /api/finance/transactions/:id error:", error);
    return NextResponse.json(
      { success: false, message: "ডাটা লোড করতে সমস্যা হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/finance/transactions/:id
 * Deletes a transaction
 */
export async function DELETE(request, { params }) {
  try {
    const user = await getAuthUser(request);
    if (!user || (user.role !== "admin" && user.role !== "super_admin")) {
      return NextResponse.json(
        { success: false, message: "অননুমোদিত অনুরোধ। শুধুমাত্র অ্যাডমিন লেনদেন ডিলিট করতে পারেন।" },
        { status: 403 }
      );
    }

    const { id } = await params;
    if (!id) {
      return NextResponse.json(
        { success: false, message: "লেনদেন আইডি আবশ্যক।" },
        { status: 400 }
      );
    }

    const collection = getFinanceTransactionsCollection();
    const filter = ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { _id: id };

    const result = await collection.deleteOne(filter);
    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, message: "লেনদেন পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "লেনদেন সফলভাবে মুছে ফেলা হয়েছে।",
    });
  } catch (error) {
    console.error("DELETE /api/finance/transactions/:id error:", error);
    return NextResponse.json(
      { success: false, message: "লেনদেন মুছতে সমস্যা হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}
