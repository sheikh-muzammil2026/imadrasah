"use client";

import { useState, useMemo, useRef } from "react";
import { useReactToPrint } from "react-to-print";
import {
  Wallet,
  CreditCard,
  Printer,
  Search,
  RefreshCw,
  FileText,
  Calendar,
  CheckCircle2,
  Hash,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";

export default function RoleFinanceHistoryClient({
  role = "student",
  initialData = null,
}) {
  const isTeacher = role === "teacher";
  const isAdminStaff = role === "admin" || role === "super_admin";
  const isSalaryRecipient = isTeacher || isAdminStaff;
  const [data, setData] = useState(
    initialData || {
      role,
      user: null,
      summary: { totalIncome: 0, totalExpense: 0, totalAmount: 0, count: 0 },
      transactions: [],
    }
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [monthFilter, setMonthFilter] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState(null);

  const statementPrintRef = useRef(null);
  const voucherPrintRef = useRef(null);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await fetch(buildApiUrl("/api/finance/my-history"), {
        headers: buildClientAuthHeaders(),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setData({
          role: json.role || role,
          user: json.user || null,
          summary: json.summary || { totalIncome: 0, totalExpense: 0, totalAmount: 0, count: 0 },
          transactions: Array.isArray(json.transactions) ? json.transactions : [],
        });
        toast.success("আর্থিক বিবরণী হালনাগাদ হয়েছে!");
      } else {
        toast.error(json.message || "তথ্য লোড করতে সমস্যা হয়েছে।");
      }
    } catch {
      toast.error("সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে।");
    } finally {
      setRefreshing(false);
    }
  };

  const handlePrintStatement = useReactToPrint({
    contentRef: statementPrintRef,
    documentTitle: `${
      isAdminStaff
        ? "Admin-Salary-Statement"
        : isTeacher
        ? "Teacher-Salary-Statement"
        : "Student-Payment-History"
    }`,
  });

  const handlePrintVoucher = useReactToPrint({
    contentRef: voucherPrintRef,
    documentTitle: `Voucher-${selectedVoucher?.voucherNo || "Receipt"}`,
  });

  const transactions = useMemo(
    () => (Array.isArray(data.transactions) ? data.transactions : []),
    [data.transactions]
  );

  const filteredTransactions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (monthFilter && !String(tx.date || "").startsWith(monthFilter) && tx.salaryMonth !== monthFilter) {
        return false;
      }
      if (!q) return true;
      return (
        String(tx.voucherNo || "").toLowerCase().includes(q) ||
        String(tx.categoryName || "").toLowerCase().includes(q) ||
        String(tx.note || "").toLowerCase().includes(q) ||
        String(tx.reference || "").toLowerCase().includes(q) ||
        String(tx.transactionId || "").toLowerCase().includes(q) ||
        String(tx.courseTitle || "").toLowerCase().includes(q) ||
        String(tx.salaryMonth || "").toLowerCase().includes(q)
      );
    });
  }, [transactions, searchTerm, monthFilter]);

  const filteredTotal = useMemo(
    () => filteredTransactions.reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0),
    [filteredTransactions]
  );

  return (
    <div className="space-y-6 font-bornomala pb-10">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] text-white p-6 sm:p-7 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.22)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-75"
        />
        <div className="relative z-10 space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3 py-0.5 text-[11px] font-bold text-[#E3F2FD]">
            <Wallet className="w-3.5 h-3.5 text-[#90CAF9]" />
            <span>
              {isAdminStaff
                ? "অ্যাডমিন ব্যক্তিগত বেতন পোর্টাল"
                : isTeacher
                ? "শিক্ষক আর্থিক পোর্টাল"
                : "শিক্ষার্থী পেমেন্ট পোর্টাল"}
            </span>
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">
            {isAdminStaff
              ? "আমার বেতন হিস্ট্রি (My Salary History)"
              : isTeacher
              ? "বেতন ও হাদিয়া বিবরণী (Salary & Vouchers)"
              : "ফি ও পেমেন্ট হিস্ট্রি (Payment History)"}
          </h1>
          <p className="text-xs text-[#E3F2FD]/85 max-w-2xl">
            {isAdminStaff
              ? "সুপার অ্যাডমিন ও অর্থ বিভাগ কর্তৃক ইস্যুকৃত আপনার সকল মাসিক বেতন, বোনাস ও পেমেন্ট রসিদ এখানে সংরক্ষিত থাকে।"
              : isTeacher
              ? "প্রশাসন কর্তৃক ইস্যুকৃত আপনার সকল মাসিক হাদিয়া, বেতন ও খরচ ভাউচার এখানে স্বয়ংক্রিয়ভাবে সংরক্ষিত থাকে।"
              : "আপনার কোর্স ভর্তি ফি, মাসিক ফি এবং অ্যাডমিন অনুমোদিত সকল পেমেন্ট রসিদ এখানে দেখতে ও প্রিন্ট করতে পারবেন।"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>রিফ্রেশ</span>
          </button>
          <button
            type="button"
            onClick={handlePrintStatement}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white text-[#072B66] hover:bg-[#E3F2FD] px-4 py-2 text-xs font-extrabold shadow-sm transition cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#2196F3]" />
            <span>স্টেটমেন্ট প্রিন্ট</span>
          </button>
        </div>
      </div>

      {/* Printable Statement Wrapper */}
      <div ref={statementPrintRef} className="space-y-6 print:p-6 print:bg-white">
        {/* Print Letterhead */}
        <div className="hidden print:block text-center border-b-2 border-[#0D47A1] pb-3 mb-4">
          <h2 className="text-lg font-black text-[#072B66]">{siteConfig.identity.name.bn}</h2>
          <p className="text-xs text-slate-600 font-ubuntu-sans">{siteConfig.identity.name.en}</p>
          <p className="text-sm font-extrabold text-[#0D47A1] mt-1">
            {isAdminStaff
              ? "অ্যাডমিনের ব্যক্তিগত বেতন বিবরণী"
              : isTeacher
              ? "শিক্ষকের বেতন ও হাদিয়া বিবরণী"
              : "শিক্ষার্থীর ফি ও পেমেন্ট বিবরণী"}
          </p>
          {data.user && (
            <p className="text-xs text-slate-600 mt-0.5">
              নাম: {data.user.name} | ইমেইল: {data.user.email}
              {data.user.teacherId ? ` | শিক্ষক আইডি: ${data.user.teacherId}` : ""}
              {data.user.studentId ? ` | শিক্ষার্থী আইডি: ${data.user.studentId}` : ""}
            </p>
          )}
        </div>

        {/* Summary Bento KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-3xl bg-white border border-[#90CAF9]/75 p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-500">
                {isSalaryRecipient ? "সর্বমোট প্রাপ্ত বেতন / হাদিয়া" : "সর্বমোট পরিশোধিত ফি"}
              </span>
              <h3 className="text-2xl font-black text-[#0D47A1] mt-1">
                ৳{Number(filteredTotal || 0).toLocaleString("bn-BD")}
              </h3>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center">
              <Wallet className="w-5 h-5 text-[#2196F3]" />
            </div>
          </div>

          <div className="rounded-3xl bg-[#F4F9FF] border border-[#90CAF9]/75 p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-500">মোট ভাউচার / রসিদ সংখ্যা</span>
              <h3 className="text-2xl font-black text-[#072B66] mt-1">
                {filteredTransactions.length.toLocaleString("bn-BD")}টি
              </h3>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-white border border-[#90CAF9]/70 text-[#2196F3] flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-emerald-200 p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-500">
                {isAdminStaff ? "পদবি / রোল" : isTeacher ? "শিক্ষক আইডি" : "শিক্ষার্থী আইডি"}
              </span>
              <h3 className="text-xl font-mono font-black text-emerald-700 mt-1">
                {isAdminStaff
                  ? data.user?.role === "super_admin"
                    ? "সুপার অ্যাডমিন"
                    : "অ্যাডমিন"
                  : (isTeacher ? data.user?.teacherId : data.user?.studentId) || "নির্ধারিত নয়"}
              </h3>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Filter Bar + Ledger Table */}
        <div className="rounded-3xl bg-white border border-[#90CAF9]/75 p-5 sm:p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 print:hidden">
            <div className="relative sm:col-span-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="ভাউচার নম্বর, খাত, ট্রানজেকশন আইডি বা বিবরণ দিয়ে খুঁজুন..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#90CAF9]/70 bg-[#F8FBFF] text-xs focus:outline-none focus:border-[#2196F3]"
              />
            </div>
            <div className="relative">
              <Calendar className="w-4 h-4 text-[#2196F3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="month"
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#90CAF9]/70 bg-white text-xs text-[#072B66] focus:outline-none focus:border-[#2196F3]"
              />
            </div>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="py-12 text-center space-y-2 rounded-2xl bg-[#F8FBFF] border border-dashed border-[#90CAF9]">
              <CreditCard className="w-8 h-8 text-[#90CAF9] mx-auto" />
              <p className="text-sm font-bold text-[#0D47A1]">
                এখনও কোনো আর্থিক রেকর্ড পাওয়া যায়নি।
              </p>
              <p className="text-xs text-slate-500">
                {isTeacher
                  ? "অ্যাডমিন আপনার নামে বেতন বা হাদিয়া ভাউচার ইস্যু করলে তা সাথে সাথে এখানে দেখা যাবে।"
                  : "আপনার কোর্স ভর্তি বা ফি পেমেন্ট অনুমোদিত হলে সকল রসিদ এখানে প্রদর্শিত হবে।"}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-[#90CAF9]/45 rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#E3F2FD] text-[#072B66] font-bold border-b border-[#90CAF9]/50">
                  <tr>
                    <th className="p-3">ভাউচার নং</th>
                    <th className="p-3">তারিখ</th>
                    <th className="p-3">খাত ও বিবরণ</th>
                    <th className="p-3">পেমেন্ট মাধ্যম ও রেফারেন্স</th>
                    <th className="p-3 text-right">পরিমাণ</th>
                    <th className="p-3 text-right print:hidden">রসিদ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTransactions.map((tx) => (
                    <tr key={tx._id} className="hover:bg-[#F8FBFF] transition">
                      <td className="p-3 font-mono font-bold text-[#0D47A1]">
                        {tx.voucherNo || "—"}
                      </td>
                      <td className="p-3 text-slate-600">
                        <span className="block">{tx.date || "—"}</span>
                        {tx.salaryMonth && (
                          <span className="text-[10px] font-bold text-[#2196F3]">
                            মাস: {tx.salaryMonth}
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        <span className="font-bold text-[#072B66] block">{tx.categoryName}</span>
                        {tx.note && <span className="text-[11px] text-slate-500">{tx.note}</span>}
                      </td>
                      <td className="p-3 text-slate-600">
                        <span className="font-semibold block">{tx.paymentMethod || "—"}</span>
                        {(tx.transactionId || tx.reference) && (
                          <span className="font-mono text-[10px] text-slate-400 inline-flex items-center gap-0.5">
                            <Hash className="w-3 h-3" />
                            {tx.transactionId || tx.reference}
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-right font-black text-sm text-[#0D47A1]">
                        {tx.currency === "USD" ? "$" : "৳"}
                        {Number(tx.amount || 0).toLocaleString("bn-BD")}
                      </td>
                      <td className="p-3 text-right print:hidden">
                        <button
                          type="button"
                          onClick={() => setSelectedVoucher(tx)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#E3F2FD] hover:bg-[#0D47A1] text-[#0D47A1] hover:text-white px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>রসিদ</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Individual Voucher Print Modal */}
      {selectedVoucher && (
        <div className="fixed inset-0 z-50 bg-[#072B66]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#90CAF9]/80 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-extrabold text-[#072B66] flex items-center gap-1.5">
                <Printer className="w-4 h-4 text-[#2196F3]" />
                <span>অফিশিয়াল ডিজিটাল ভাউচার রসিদ</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintVoucher}
                  className="btn-primary py-1.5 px-3 text-xs inline-flex items-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>প্রিন্ট</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedVoucher(null)}
                  className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div ref={voucherPrintRef} className="p-5 rounded-2xl border-2 border-[#90CAF9]/70 space-y-4 bg-white">
              <div className="text-center border-b border-slate-200 pb-3 space-y-1">
                <h3 className="text-base font-black text-[#072B66]">
                  {siteConfig.identity.name.bn}
                </h3>
                <p className="text-[11px] text-slate-500 font-ubuntu-sans">
                  {siteConfig.identity.name.en}
                </p>
                <span className="inline-block mt-1 px-3 py-0.5 rounded-full bg-[#E3F2FD] text-[#0D47A1] text-[11px] font-extrabold">
                  {isTeacher ? "শিক্ষক বেতন / হাদিয়া ভাউচার" : "শিক্ষার্থী পেমেন্ট রসিদ"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">ভাউচার নম্বর</span>
                  <span className="font-mono font-bold text-[#0D47A1]">
                    {selectedVoucher.voucherNo}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block text-[10px]">তারিখ</span>
                  <span className="font-bold text-[#072B66]">{selectedVoucher.date}</span>
                </div>
              </div>

              <div className="rounded-xl bg-[#F8FBFF] border border-[#90CAF9]/50 p-3.5 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">খাত:</span>
                  <span className="font-bold text-[#072B66]">{selectedVoucher.categoryName}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">পেমেন্ট মাধ্যম:</span>
                  <span className="font-bold text-[#072B66]">{selectedVoucher.paymentMethod}</span>
                </div>
                {(selectedVoucher.transactionId || selectedVoucher.reference) && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">ট্রানজেকশন / রেফারেন্স:</span>
                    <span className="font-mono font-bold text-[#0D47A1]">
                      {selectedVoucher.transactionId || selectedVoucher.reference}
                    </span>
                  </div>
                )}
                {selectedVoucher.salaryMonth && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">মাস:</span>
                    <span className="font-bold text-[#072B66]">{selectedVoucher.salaryMonth}</span>
                  </div>
                )}
                <div className="flex justify-between gap-2 pt-2 border-t border-[#90CAF9]/40">
                  <span className="font-extrabold text-[#072B66]">মোট পরিমাণ:</span>
                  <span className="font-black text-base text-[#0D47A1]">
                    {selectedVoucher.currency === "USD" ? "$" : "৳"}
                    {Number(selectedVoucher.amount || 0).toLocaleString("bn-BD")}
                  </span>
                </div>
              </div>

              {selectedVoucher.note && (
                <p className="text-[11px] text-slate-600">
                  <strong>বিবরণ:</strong> {selectedVoucher.note}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
