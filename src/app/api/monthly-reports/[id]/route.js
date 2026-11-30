import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getMonthlyReportsCollection } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * GET /api/monthly-reports/[id]
 * Fetch a single monthly report by ID for public verification and report preview
 */
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "রিপোর্ট আইডি আবশ্যক।" },
        { status: 400 }
      );
    }

    let filter = {};
    try {
      filter = { _id: new ObjectId(id) };
    } catch {
      filter = { _id: id };
    }

    const collection = getMonthlyReportsCollection();
    const report = await collection.findOne(filter);

    if (!report) {
      return NextResponse.json(
        { success: false, message: "উক্ত আইডির কোনো অফিসিয়াল মাসিক রিপোর্ট পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      report,
    });
  } catch (error) {
    console.error("GET /api/monthly-reports/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "রিপোর্ট লোড করতে সমস্যা হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}
