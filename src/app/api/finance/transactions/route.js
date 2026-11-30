import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getFinanceTransactionsCollection, getFinanceCategoriesCollection } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-helper";

export const dynamic = "force-dynamic";

/**
 * GET /api/finance/transactions
 * Returns list of financial transactions and summary metrics
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type"); // "income" or "expense"
    const categoryId = searchParams.get("categoryId");
    const search = searchParams.get("search");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const month = searchParams.get("month"); // e.g. "2026-11"

    const query = {};
    if (type && (type === "income" || type === "expense")) {
      query.type = type;
    }
    if (categoryId) {
      query.categoryId = categoryId;
    }
    if (month) {
      query.date = { $regex: `^${month}` };
    } else if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = startDate;
      if (endDate) query.date.$lte = endDate;
    }
    if (search) {
      query.$or = [
        { voucherNo: { $regex: search, $options: "i" } },
        { note: { $regex: search, $options: "i" } },
        { reference: { $regex: search, $options: "i" } },
        { categoryName: { $regex: search, $options: "i" } },
      ];
    }

    const collection = getFinanceTransactionsCollection();
    const transactions = await collection
      .find(query)
      .sort({ date: -1, createdAt: -1 })
      .toArray();

    // Compute metrics
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === "income") {
        totalIncome += amt;
      } else if (tx.type === "expense") {
        totalExpense += amt;
      }
    });

    const netBalance = totalIncome - totalExpense;

    return NextResponse.json({
      success: true,
      count: transactions.length,
      metrics: {
        totalIncome,
        totalExpense,
        netBalance,
      },
      transactions,
    });
  } catch (error) {
    console.error("GET /api/finance/transactions error:", error);
    return NextResponse.json(
      { success: false, message: "লেনদেন তালিকা লোড করতে সমস্যা হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}

/**
 * POST /api/finance/transactions
 * Creates a new financial transaction with auto-generated Voucher No
 */
export async function POST(request) {
  try {
    const user = await getAuthUser(request);
    if (!user || (user.role !== "admin" && user.role !== "super_admin" && user.role !== "accountant")) {
      return NextResponse.json(
        { success: false, message: "অননুমোদিত অনুরোধ। শুধুমাত্র অনুমোদিত কর্তৃপক্ষ লেনদেন এন্ট্রি করতে পারেন।" },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const {
      type,
      categoryId,
      categoryName,
      amount,
      currency = "BDT",
      date,
      paymentMethod = "ক্যাশ",
      reference = "",
      note = "",
      paidTo = "",
      receivedFrom = "",
    } = body;

    if (!type || (type !== "income" && type !== "expense")) {
      return NextResponse.json(
        { success: false, message: "লেনদেনের ধরণ (আয় অথবা ব্যয়) নির্বাচন করুন।" },
        { status: 400 }
      );
    }

    const numericAmount = Number(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      return NextResponse.json(
        { success: false, message: "সঠিক টাকার পরিমাণ দিন (০ এর বেশি হতে হবে)।" },
        { status: 400 }
      );
    }

    if (!categoryName) {
      return NextResponse.json(
        { success: false, message: "লেনদেনের খাত (ক্যাটাগরি) নির্বাচন করুন।" },
        { status: 400 }
      );
    }

    const collection = getFinanceTransactionsCollection();
    const count = await collection.countDocuments();
    const nextSeq = count + 1;
    const year = new Date().getFullYear();
    const seqStr = String(nextSeq).padStart(4, "0");
    const voucherNo = `VCH-${year}-${seqStr}`;

    const newTransaction = {
      voucherNo,
      type,
      categoryId: categoryId || "",
      categoryName,
      amount: numericAmount,
      currency,
      date: date || new Date().toISOString().split("T")[0],
      paymentMethod,
      reference: reference.trim(),
      note: note.trim(),
      paidTo: paidTo.trim(),
      receivedFrom: receivedFrom.trim(),
      createdBy: user.name || user.email || "অ্যাকাউন্ট্যান্ট",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await collection.insertOne(newTransaction);

    return NextResponse.json({
      success: true,
      message: `লেনদেন সফলভাবে সংরক্ষণ করা হয়েছে! ভাউচার নং: ${voucherNo}`,
      transaction: { ...newTransaction, _id: result.insertedId },
    });
  } catch (error) {
    console.error("POST /api/finance/transactions error:", error);
    return NextResponse.json(
      { success: false, message: "লেনদেন তৈরি করতে সমস্যা হয়েছে।", error: error.message },
      { status: 500 }
    );
  }
}
