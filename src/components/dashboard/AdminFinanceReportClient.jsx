"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useReactToPrint } from "react-to-print";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Wallet,
  Printer,
  Calendar,
  ArrowLeft,
  Loader2,
  FileText,
  RefreshCw,
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";

const BN_MONTH_NAMES = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];

function formatMonthBn(monthStr) {
  if (!monthStr || !/^\d{4}-\d{2}$/.test(monthStr)) return monthStr || "চলতি মাস";
  const [y, m] = monthStr.split("-");
  const monthIdx = Number(m) - 1;
  const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  const bnYear = String(y).replace(/\d/g, (d) => bnDigits[Number(d)]);
  return `${BN_MONTH_NAMES[monthIdx] || m} ${bnYear}`;
}

export default function AdminFinanceReportClient({ initialReport }) {
  const [report, setReport] = useState(
    initialReport || {
      month: new Date().toISOString().slice(0, 7),
      summary: {
        totalIncome: 0,
        totalExpense: 0,
        netBalance: 0,
        incomeCount: 0,
        expenseCount: 0,
        totalCount: 0,
      },
      incomeByCategory: [],
      expenseByCategory: [],
      transactions: [],
    }
  );
  const [selectedMonth, setSelectedMonth] = useState(
    initialReport?.month || new Date().toISOString().slice(0, 7)
  );
  const [loading, setLoading] = useState(false);
  const printRef = useRef(null);

  const loadMonthReport = async (nextMonth) => {
    setLoading(true);
    try {
      const res = await fetch(
        buildApiUrl(`/api/finance/monthly-report?month=${encodeURIComponent(nextMonth)}`),
        { headers: buildClientAuthHeaders() }
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setReport({
          month: data.month || nextMonth,
          summary: data.summary || {
            totalIncome: 0,
            totalExpense: 0,
            netBalance: 0,
            incomeCount: 0,
            expenseCount: 0,
            totalCount: 0,
          },
          incomeByCategory: Array.isArray(data.incomeByCategory) ? data.incomeByCategory : [],
          expenseByCategory: Array.isArray(data.expenseByCategory) ? data.expenseByCategory : [],
          transactions: Array.isArray(data.transactions) ? data.transactions : [],
        });
      } else {
        toast.error(data.message || "মাসিক রিপোর্ট লোড করা যায়নি।");
      }
    } catch {
      toast.error("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  const handleMonthChange = (e) => {
    const val = e.target.value;
    setSelectedMonth(val);
    if (val) loadMonthReport(val);
  };

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Monthly-Finance-Report-${report.month}`,
  });

  const { summary, incomeByCategory, expenseByCategory, transactions } = report;

  return (
    <div className="space-y-6 font-bornomala pb-10">
      {/* Top Action Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white p-6 sm:p-7 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.22)] flex flex-col lg:flex-row lg:items-center justify-between gap-4 print:hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-75"
        />
        <div className="relative z-10 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#90CAF9]">
            <Link href="/dashboard/admin/finance" className="hover:underline inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>অর্থ ও হিসাব ব্যবস্থাপনা</span>
            </Link>
            <span>/</span>
            <span className="text-white">মাসিক আয়-ব্যয় রিপোর্ট</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-[#90CAF9]" />
            <span>মাসিক আয়-ব্যয় সারসংক্ষেপ রিপোর্ট</span>
          </h1>
          <p className="text-xs text-[#E3F2FD]/85">
            প্রতি মাসের খাতভিত্তিক আয়, ব্যয়, নিট স্থিতি এবং প্রিন্টযোগ্য প্রাতিষ্ঠানিক আর্থিক বিবরণী।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 bg-white/10 border border-white/25 rounded-xl px-3 py-2">
            <Calendar className="w-4 h-4 text-[#90CAF9]" />
            <input
              type="month"
              value={selectedMonth}
              onChange={handleMonthChange}
              className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={() => loadMonthReport(selectedMonth)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>রিফ্রেশ</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white text-[#072B66] hover:bg-[#E3F2FD] px-4 py-2 text-xs font-extrabold shadow-sm transition cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#2196F3]" />
            <span>রিপোর্ট প্রিন্ট / PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Institutional Report Body */}
      <div
        ref={printRef}
        className="space-y-6 print:p-6 print:bg-white"
      >
        {/* Print-only Institutional Letterhead */}
        <div className="hidden print:block text-center border-b-2 border-[#0D47A1] pb-4 mb-4">
          <h2 className="text-xl font-black text-[#072B66]">
            {siteConfig.identity.name.bn}
          </h2>
          <p className="text-xs font-bold text-slate-600 font-ubuntu-sans">
            {siteConfig.identity.name.en}
          </p>
          <p className="text-sm font-extrabold text-[#0D47A1] mt-2">
            মাসিক আয় ও ব্যয় বিবরণী — {formatMonthBn(report.month)}
          </p>
        </div>

        {/* Month Banner + KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-4 rounded-3xl bg-white border border-emerald-200 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <span>মোট আয় ({formatMonthBn(report.month)})</span>
              </span>
              <h3 className="text-2xl font-black text-emerald-700 mt-1.5">
                ৳{Number(summary.totalIncome || 0).toLocaleString("bn-BD")}
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                মোট জমা ভাউচার: {Number(summary.incomeCount || 0).toLocaleString("bn-BD")}টি
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>

          <div className="md:col-span-4 rounded-3xl bg-[#F4F9FF] border border-rose-200 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                <TrendingDown className="w-4 h-4 text-rose-600" />
                <span>মোট ব্যয় ({formatMonthBn(report.month)})</span>
              </span>
              <h3 className="text-2xl font-black text-rose-700 mt-1.5">
                ৳{Number(summary.totalExpense || 0).toLocaleString("bn-BD")}
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                মোট খরচ ভাউচার: {Number(summary.expenseCount || 0).toLocaleString("bn-BD")}টি
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <TrendingDown className="w-6 h-6" />
            </div>
          </div>

          <div className="relative overflow-hidden md:col-span-4 rounded-3xl bg-gradient-to-br from-[#072B66] to-[#0D47A1] text-white p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.22)] flex items-center justify-between">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-75"
            />
            <div className="relative z-10">
              <span className="text-xs font-bold text-[#90CAF9] flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-[#90CAF9]" />
                <span>মাসিক নিট ব্যালেন্স</span>
              </span>
              <h3 className="text-2xl font-black text-white mt-1.5">
                ৳{Number(summary.netBalance || 0).toLocaleString("bn-BD")}
              </h3>
              <p className="text-[11px] text-[#E3F2FD]/80 mt-0.5">
                সর্বমোট লেনদেন: {Number(summary.totalCount || 0).toLocaleString("bn-BD")}টি
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-white/15 text-[#90CAF9] flex items-center justify-center shrink-0">
              <Wallet className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Category Breakdown Bento (12-col split) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Income Breakdown */}
          <div className="lg:col-span-6 rounded-3xl bg-white border border-[#90CAF9]/70 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] space-y-4">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 pb-3">
              <h3 className="text-sm sm:text-base font-extrabold text-[#072B66] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <span>খাতভিত্তিক আয়ের বিবরণ</span>
              </h3>
              <span className="text-xs font-extrabold text-emerald-700">
                ৳{Number(summary.totalIncome || 0).toLocaleString("bn-BD")}
              </span>
            </div>

            {incomeByCategory.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4 text-center">
                এই মাসে কোনো আয়ের খাত লিপিবদ্ধ হয়নি।
              </p>
            ) : (
              <div className="space-y-3">
                {incomeByCategory.map((item) => {
                  const pct =
                    summary.totalIncome > 0
                      ? Math.round((item.amount / summary.totalIncome) * 100)
                      : 0;
                  return (
                    <div key={item.categoryName} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#072B66]">
                          {item.categoryName}{" "}
                          <span className="text-[10px] text-slate-400">({item.count}টি)</span>
                        </span>
                        <span className="font-extrabold text-emerald-700">
                          ৳{Number(item.amount).toLocaleString("bn-BD")} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-emerald-50 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${Math.max(pct, 4)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Expense Breakdown */}
          <div className="lg:col-span-6 rounded-3xl bg-[#F4F9FF] border border-[#90CAF9]/70 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] space-y-4">
            <div className="flex items-center justify-between border-b border-[#90CAF9]/40 pb-3">
              <h3 className="text-sm sm:text-base font-extrabold text-[#072B66] flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-rose-600" />
                <span>খাতভিত্তিক ব্যয়ের বিবরণ</span>
              </h3>
              <span className="text-xs font-extrabold text-rose-700">
                ৳{Number(summary.totalExpense || 0).toLocaleString("bn-BD")}
              </span>
            </div>

            {expenseByCategory.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4 text-center">
                এই মাসে কোনো ব্যয়ের খাত লিপিবদ্ধ হয়নি।
              </p>
            ) : (
              <div className="space-y-3">
                {expenseByCategory.map((item) => {
                  const pct =
                    summary.totalExpense > 0
                      ? Math.round((item.amount / summary.totalExpense) * 100)
                      : 0;
                  return (
                    <div key={item.categoryName} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#072B66]">
                          {item.categoryName}{" "}
                          <span className="text-[10px] text-slate-400">({item.count}টি)</span>
                        </span>
                        <span className="font-extrabold text-rose-700">
                          ৳{Number(item.amount).toLocaleString("bn-BD")} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-rose-50 overflow-hidden">
                        <div
                          className="h-full bg-rose-500 rounded-full"
                          style={{ width: `${Math.max(pct, 4)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Full Monthly Transactions Ledger */}
        <div className="rounded-3xl bg-white border border-[#90CAF9]/70 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] space-y-4">
          <div className="flex items-center justify-between border-b border-[#90CAF9]/40 pb-3">
            <h3 className="text-sm sm:text-base font-extrabold text-[#072B66] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#2196F3]" />
              <span>বিস্তারিত মাসিক লেনদেন লেজার — {formatMonthBn(report.month)}</span>
            </h3>
            <span className="text-xs font-bold text-[#0D47A1] bg-[#E3F2FD] px-3 py-1 rounded-full">
              {transactions.length}টি এন্ট্রি
            </span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-[#2196F3]" />
              <span>মাসিক রিপোর্ট লোড হচ্ছে...</span>
            </div>
          ) : transactions.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              নির্বাচিত মাসে ({formatMonthBn(report.month)}) কোনো লেনদেন পাওয়া যায়নি।
            </div>
          ) : (
            <div className="overflow-x-auto border border-[#90CAF9]/45 rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#E3F2FD] text-[#072B66] font-bold border-b border-[#90CAF9]/50">
                  <tr>
                    <th className="p-3">ভাউচার নং</th>
                    <th className="p-3">তারিখ</th>
                    <th className="p-3">খাত ও ধরণ</th>
                    <th className="p-3">সংশ্লিষ্ট ব্যক্তি / বিবরণ</th>
                    <th className="p-3">মাধ্যম ও রেফারেন্স</th>
                    <th className="p-3 text-right">পরিমাণ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.map((tx) => {
                    const isIncome = tx.type === "income";
                    return (
                      <tr key={tx._id} className="hover:bg-[#F8FBFF]">
                        <td className="p-3 font-mono font-bold text-[#0D47A1]">
                          {tx.voucherNo}
                        </td>
                        <td className="p-3 text-slate-600">{tx.date}</td>
                        <td className="p-3">
                          <span className="font-bold text-[#072B66] block">{tx.categoryName}</span>
                          <span
                            className={`inline-block text-[10px] font-extrabold px-1.5 py-0.5 rounded ${
                              isIncome
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-rose-100 text-rose-800"
                            }`}
                          >
                            {isIncome ? "+ আয়" : "- ব্যয়"}
                          </span>
                        </td>
                        <td className="p-3 text-slate-600">
                          <p className="font-semibold text-[#072B66]">
                            {isIncome ? tx.receivedFrom || "—" : tx.paidTo || "—"}
                            {tx.teacherId ? ` (শিক্ষক: ${tx.teacherId})` : ""}
                            {tx.studentId ? ` (শিক্ষার্থী: ${tx.studentId})` : ""}
                          </p>
                          {tx.note && <p className="text-[11px] text-slate-500">{tx.note}</p>}
                        </td>
                        <td className="p-3 text-slate-600">
                          <span className="font-semibold block">{tx.paymentMethod}</span>
                          {tx.reference && (
                            <span className="font-mono text-[10px] text-slate-400">
                              Ref: {tx.reference}
                            </span>
                          )}
                        </td>
                        <td
                          className={`p-3 text-right font-black text-sm ${
                            isIncome ? "text-emerald-700" : "text-rose-700"
                          }`}
                        >
                          {isIncome ? "+" : "-"} ৳{Number(tx.amount || 0).toLocaleString("bn-BD")}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Print-only Audit Sign-off */}
          <div className="hidden print:grid grid-cols-3 gap-6 pt-12 text-center text-xs text-slate-600">
            <div className="border-t border-slate-400 pt-1.5">
              <p className="font-bold">হিসাবরক্ষক</p>
            </div>
            <div className="border-t border-slate-400 pt-1.5">
              <p className="font-bold">অ্যাডমিন / যাচাইকারী</p>
            </div>
            <div className="border-t border-slate-400 pt-1.5">
              <p className="font-bold">চেয়ারম্যান / পরিচালক</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
