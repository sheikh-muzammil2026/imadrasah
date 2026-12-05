"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Layers,
  Plus,
  Search,
  Printer,
  Trash2,
  Eye,
  Calendar,
  CreditCard,
  FileText,
  Tag,
  ArrowRight,
  RefreshCw,
  Check,
  X,
  Building,
  CheckCircle,
  HelpCircle,
  UserCheck,
  BarChart3,
  Loader2,
  ShieldAlert,
  Mail,
  Lock,
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";
import { getCurrentUser } from "@/lib/store";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";

export default function AdminFinanceClient({
  sessionUser = null,
  initialTransactions = [],
  initialCategories = [],
  initialMetrics = { totalIncome: 0, totalExpense: 0, netBalance: 0 },
}) {
  const [transactions, setTransactions] = useState(initialTransactions);
  const [categories, setCategories] = useState(initialCategories);
  const [metrics, setMetrics] = useState(initialMetrics);
  const [loading, setLoading] = useState(false);
  const didMountFiltersRef = useRef(false);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState("");

  // Modals
  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [entryType, setEntryType] = useState("income"); // "income" or "expense"
  const [submittingEntry, setSubmittingEntry] = useState(false);
  const [viewingVoucher, setViewingVoucher] = useState(null);
  const [deleteTargetTx, setDeleteTargetTx] = useState(null);
  const [deleteConfirmEmail, setDeleteConfirmEmail] = useState("");
  const [deletingTx, setDeletingTx] = useState(false);

  const activeUserEmail = String(
    sessionUser?.email ||
      (typeof window !== "undefined" ? getCurrentUser()?.email : "") ||
      ""
  ).trim();

  const isDeleteEmailMatched = Boolean(
    activeUserEmail &&
      deleteConfirmEmail.trim().toLowerCase() === activeUserEmail.toLowerCase()
  );

  // Form State
  const [formData, setFormData] = useState({
    categoryId: "",
    categoryName: "",
    amount: "",
    currency: "BDT",
    date: new Date().toISOString().split("T")[0],
    paymentMethod: "ব্যাংক ট্রান্সফার",
    reference: "",
    note: "",
    paidTo: "",
    receivedFrom: "",
    recipientUserId: "",
    recipientRole: "",
    recipientEmail: "",
    teacherId: "",
    recipientDepartment: "",
    recipientDesignation: "",
    salaryMonth: new Date().toISOString().slice(0, 7),
  });

  // Teacher Auto-Lookup state for Expense Voucher
  const [teacherLookupQuery, setTeacherLookupQuery] = useState("");
  const [teacherLookupResults, setTeacherLookupResults] = useState([]);
  const [lookingUpTeacher, setLookingUpTeacher] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);

  const handleLookupTeacher = async (queryOverride) => {
    const q = typeof queryOverride === "string" ? queryOverride : teacherLookupQuery;
    setLookingUpTeacher(true);
    try {
      const res = await fetch(
        buildApiUrl(`/api/finance/lookup-teacher?q=${encodeURIComponent(q.trim())}`),
        { headers: buildClientAuthHeaders() }
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        const list = Array.isArray(data.teachers) ? data.teachers : [];
        setTeacherLookupResults(list);
        if (list.length === 1 && q.trim()) {
          handleSelectTeacher(list[0]);
        } else if (list.length === 0) {
          toast.info("এই আইডি বা ইমেইলে কোনো শিক্ষক পাওয়া যায়নি।");
        }
      } else {
        toast.error(data.message || "শিক্ষকের তথ্য খুঁজতে সমস্যা হয়েছে।");
      }
    } catch {
      toast.error("সার্ভার সংযোগে সমস্যা হয়েছে।");
    } finally {
      setLookingUpTeacher(false);
    }
  };

  const handleSelectTeacher = (teacher) => {
    if (!teacher) return;
    setSelectedTeacher(teacher);
    setTeacherLookupResults([]);
    setTeacherLookupQuery(teacher.teacherId || teacher.email || teacher.name || "");
    setFormData((prev) => ({
      ...prev,
      paidTo: teacher.name || prev.paidTo,
      recipientUserId: teacher._id || teacher.id || "",
      recipientRole: "teacher",
      recipientEmail: teacher.email || "",
      teacherId: teacher.teacherId || "",
      recipientDepartment: teacher.department || "",
      recipientDesignation: teacher.designation || "",
    }));
    toast.success(`${teacher.name} (${teacher.teacherId || teacher.email}) যুক্ত করা হয়েছে!`);
  };

  const handleClearSelectedTeacher = () => {
    setSelectedTeacher(null);
    setTeacherLookupQuery("");
    setTeacherLookupResults([]);
    setFormData((prev) => ({
      ...prev,
      recipientUserId: "",
      recipientRole: "",
      recipientEmail: "",
      teacherId: "",
      recipientDepartment: "",
      recipientDesignation: "",
    }));
  };

  const voucherPrintRef = useRef(null);

  // Fetch Transactions & Metrics (user-triggered filters & mutations)
  const fetchTransactions = async (overrides = {}) => {
    const nextType = overrides.typeFilter ?? typeFilter;
    const nextCat = overrides.categoryFilter ?? categoryFilter;
    const nextMonth = overrides.monthFilter ?? monthFilter;
    const nextSearch = overrides.searchTerm ?? searchTerm;

    setLoading(true);
    try {
      let url = "/api/finance/transactions?";
      if (nextType !== "all") url += `type=${nextType}&`;
      if (nextCat !== "all") url += `categoryId=${nextCat}&`;
      if (nextMonth) url += `month=${nextMonth}&`;
      if (nextSearch.trim()) url += `search=${encodeURIComponent(nextSearch.trim())}&`;

      const res = await fetch(buildApiUrl(url), { headers: buildClientAuthHeaders() });
      const data = await res.json().catch(() => ({}));
      if (data.success) {
        setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
        setMetrics(data.metrics || { totalIncome: 0, totalExpense: 0, netBalance: 0 });
      }
    } catch (err) {
      console.error("Failed to load transactions:", err);
      toast.error("লেনদেন তালিকা লোড করা যায়নি।");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!didMountFiltersRef.current) {
      didMountFiltersRef.current = true;
      return;
    }
    fetchTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeFilter, categoryFilter, monthFilter]);

  // Open Entry Modal
  const openEntryModal = (type) => {
    setEntryType(type);
    const availableCats = categories.filter((c) => c.type === type && c.isActive !== false);
    const defaultCat = availableCats[0] || {};
    setSelectedTeacher(null);
    setTeacherLookupQuery("");
    setTeacherLookupResults([]);

    setFormData({
      categoryId: defaultCat._id || "",
      categoryName: defaultCat.name || "",
      amount: "",
      currency: "BDT",
      date: new Date().toISOString().split("T")[0],
      paymentMethod: "ব্যাংক ট্রান্সফার",
      reference: "",
      note: "",
      paidTo: "",
      receivedFrom: "",
      recipientUserId: "",
      recipientRole: "",
      recipientEmail: "",
      teacherId: "",
      recipientDepartment: "",
      recipientDesignation: "",
      salaryMonth: new Date().toISOString().slice(0, 7),
    });
    setEntryModalOpen(true);
  };

  // Submit Entry
  const handleSaveTransaction = async (e) => {
    e.preventDefault();
    if (!formData.amount || Number(formData.amount) <= 0) {
      toast.error("সঠিক টাকার পরিমাণ প্রদান করুন।");
      return;
    }
    if (!formData.categoryName) {
      toast.error("লেনদেনের খাত নির্বাচন করুন।");
      return;
    }

    setSubmittingEntry(true);
    try {
      const payload = {
        ...formData,
        type: entryType,
        amount: Number(formData.amount),
      };

      const res = await fetch(buildApiUrl("/api/finance/transactions"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        toast.success(data.message || "লেনদেন সফলভাবে লিপিবদ্ধ করা হয়েছে!");
        setEntryModalOpen(false);
        fetchTransactions();
      } else {
        toast.error(data.message || "লেনদেন এন্ট্রি ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error("Save transaction error:", err);
      toast.error("সার্ভার সংযোগে সমস্যা।");
    } finally {
      setSubmittingEntry(false);
    }
  };

  // Open Gmail-Gated Voucher Delete Modal
  const openDeleteModal = (tx) => {
    setDeleteTargetTx(tx);
    setDeleteConfirmEmail("");
  };

  const closeDeleteModal = () => {
    if (deletingTx) return;
    setDeleteTargetTx(null);
    setDeleteConfirmEmail("");
  };

  // Delete Transaction (only after exact Gmail verification)
  const handleConfirmDeleteTransaction = async (e) => {
    e.preventDefault();
    if (!deleteTargetTx?._id || !isDeleteEmailMatched) return;

    setDeletingTx(true);
    try {
      const res = await fetch(
        buildApiUrl(`/api/finance/transactions/${deleteTargetTx._id}`),
        {
          method: "DELETE",
          headers: buildClientAuthHeaders(),
        }
      );
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        toast.success("ভাউচার ও লেনদেন স্থায়ীভাবে মুছে ফেলা হয়েছে।");
        setDeleteTargetTx(null);
        setDeleteConfirmEmail("");
        fetchTransactions();
      } else {
        toast.error(data.message || "মুছতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error("Delete transaction error:", err);
      toast.error("সার্ভার ত্রুটি।");
    } finally {
      setDeletingTx(false);
    }
  };

  // Print Voucher
  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="space-y-6 font-bornomala pb-10">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#90CAF9]/60 shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 mb-1">
            <Link href="/dashboard/admin" className="text-[#2196F3] hover:underline">
              অ্যাডমিন ড্যাশবোর্ড
            </Link>
            <span>/</span>
            <span className="text-[#0D47A1]">অর্থ ও হিসাব ব্যবস্থাপনা</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0D47A1] flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-[#2196F3]" />
            <span>অর্থ ও হিসাব ব্যবস্থাপনা হাব (Finance & Ledger)</span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            মাদরাসার আয়-ব্যয় ট্রানজেকশন লেজার, তহবিল স্থিতি এবং ভাউচার রসিদ প্রিন্ট
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/admin/finance/reports"
            className="btn-outline py-2 px-3 text-xs flex items-center gap-1.5 shadow-2xs"
          >
            <BarChart3 className="w-3.5 h-3.5 text-[#2196F3]" />
            <span>মাসিক রিপোর্ট</span>
          </Link>

          <Link
            href="/dashboard/admin/finance/category-management"
            className="btn-outline py-2 px-3 text-xs flex items-center gap-1.5 shadow-2xs"
          >
            <Tag className="w-3.5 h-3.5 text-[#2196F3]" />
            <span>খাতসমূহ (Categories)</span>
          </Link>

          <button
            onClick={() => openEntryModal("income")}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3.5 rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>আয় লিপিবদ্ধ করুন</span>
          </button>

          <button
            onClick={() => openEntryModal("expense")}
            className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 px-3.5 rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
          >
            <TrendingDown className="w-3.5 h-3.5" />
            <span>ব্যয় লিপিবদ্ধ করুন</span>
          </button>
        </div>
      </div>

      {/* Metric Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <span>মোট আয় (Total Income)</span>
            </span>
            <h3 className="text-2xl font-black text-emerald-700 mt-1.5">
              ৳{metrics.totalIncome.toLocaleString("bn-BD")}
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">কোর্স ফি ও সদকা অনুদানসহ</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <DollarSign className="w-6 h-6 text-emerald-600" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-rose-200 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
              <TrendingDown className="w-4 h-4 text-rose-600" />
              <span>মোট ব্যয় (Total Expense)</span>
            </span>
            <h3 className="text-2xl font-black text-rose-700 mt-1.5">
              ৳{metrics.totalExpense.toLocaleString("bn-BD")}
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">শিক্ষক বেতন, ক্লাসরুম ও আইটি ব্যয়</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <CreditCard className="w-6 h-6 text-rose-600" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#90CAF9]/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
              <Building className="w-4 h-4 text-[#2196F3]" />
              <span>নিট ব্যালেন্স / তহবিল স্থিতি</span>
            </span>
            <h3 className={`text-2xl font-black mt-1.5 ${metrics.netBalance >= 0 ? "text-[#0D47A1]" : "text-red-600"}`}>
              ৳{metrics.netBalance.toLocaleString("bn-BD")}
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">বর্তমান রিজার্ভ ও নিট তহবিল</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center">
            <FileText className="w-6 h-6 text-[#2196F3]" />
          </div>
        </div>
      </div>

      {/* Transaction Filter & Search Toolbar */}
      <div className="bg-white rounded-2xl border border-[#90CAF9]/60 p-5 shadow-2xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <div className="relative sm:col-span-2">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") fetchTransactions();
              }}
              placeholder="ভাউচার নম্বর, বিবরণ, রেফারেন্স বা খাত দিয়ে খুঁজুন..."
              className="w-full pl-9 pr-3 py-2 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs focus:outline-hidden focus:border-[#2196F3]"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>

          <div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full p-2 border border-[#90CAF9]/60 rounded-xl bg-white text-xs"
            >
              <option value="all">সকল লেনদেন (আয় ও ব্যয়)</option>
              <option value="income">শুধুমাত্র আয় (Income)</option>
              <option value="expense">শুধুমাত্র ব্যয় (Expense)</option>
            </select>
          </div>

          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full p-2 border border-[#90CAF9]/60 rounded-xl bg-white text-xs"
            >
              <option value="all">সকল খাত (Categories)</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.type === "income" ? "আয়" : "ব্যয়"})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Transactions Table */}
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500">
            <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
            <span>লেনদেন তালিকা লোড হচ্ছে...</span>
          </div>
        ) : transactions.length > 0 ? (
          <div className="overflow-x-auto border border-[#90CAF9]/40 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#E3F2FD] text-[#0D47A1] font-bold border-b border-[#90CAF9]/40">
                <tr>
                  <th className="p-3">ভাউচার নং</th>
                  <th className="p-3">তারিখ</th>
                  <th className="p-3">খাত ও ধরণ</th>
                  <th className="p-3">বিবরণ ও মাধ্যম</th>
                  <th className="p-3">পরিমাণ</th>
                  <th className="p-3 text-right">পদক্ষেপ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#90CAF9]/20">
                {transactions.map((tx) => {
                  const isIncome = tx.type === "income";
                  return (
                    <tr key={tx._id} className="hover:bg-[#F8FAFD] transition">
                      <td className="p-3 font-mono font-bold text-[#0D47A1]">
                        {tx.voucherNo}
                      </td>
                      <td className="p-3 text-slate-600 text-[11px]">{tx.date}</td>
                      <td className="p-3">
                        <span className="font-bold text-slate-800 block">{tx.categoryName}</span>
                        <span
                          className={`inline-block text-[9px] font-black px-1.5 py-0.2 rounded-md ${
                            isIncome
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {isIncome ? "+ আয়" : "- ব্যয়"}
                        </span>
                      </td>
                      <td className="p-3 text-slate-600">
                        <p className="max-w-xs truncate text-[11px]">{tx.note || "—"}</p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span className="text-[10px] text-slate-400">
                            মাধ্যম: {tx.paymentMethod} {tx.reference ? `(Ref: ${tx.reference})` : ""}
                          </span>
                          {tx.teacherId && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#E3F2FD] text-[#0D47A1] border border-[#90CAF9]/70">
                              শিক্ষক আইডি: {tx.teacherId}
                              {tx.salaryMonth ? ` • ${tx.salaryMonth}` : ""}
                            </span>
                          )}
                          {tx.studentId && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                              শিক্ষার্থী আইডি: {tx.studentId}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-3">
                        <span
                          className={`font-black text-sm ${
                            isIncome ? "text-emerald-700" : "text-rose-700"
                          }`}
                        >
                          {isIncome ? "+" : "-"} ৳{Number(tx.amount).toLocaleString("bn-BD")}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setViewingVoucher(tx)}
                            className="p-1.5 text-[#0D47A1] hover:bg-[#E3F2FD] rounded-lg transition cursor-pointer"
                            title="ভাউচার রসিদ দেখুন ও প্রিন্ট করুন"
                          >
                            <Printer className="w-4 h-4 text-[#2196F3]" />
                          </button>
                          <button
                            onClick={() => openDeleteModal(tx)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-slate-500">
            কোনো লেনদেন রেকর্ড পাওয়া যায়নি। উপরের বোতাম চেপে নতুন আয় বা ব্যয় লিপিবদ্ধ করুন।
          </div>
        )}
      </div>

      {/* TRANSACTION ENTRY MODAL */}
      {entryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-[#90CAF9]/60 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-[#0D47A1] flex items-center gap-2">
                {entryType === "income" ? (
                  <>
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                    <span>নতুন আয় লিপিবদ্ধ করুন (Credit Entry)</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="w-4 h-4 text-rose-600" />
                    <span>নতুন ব্যয় লিপিবদ্ধ করুন (Debit Entry)</span>
                  </>
                )}
              </h3>
              <button
                onClick={() => setEntryModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTransaction} className="space-y-3 text-xs">
              {/* Teacher Auto-Lookup Section (Expense Vouchers only) */}
              {entryType === "expense" && (
                <div className="rounded-xl bg-[#F4F9FF] border border-[#90CAF9]/80 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-[#072B66] flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-[#2196F3]" />
                      <span>শিক্ষক বেতন / হাদিয়া অটো-লুকআপ (ঐচ্ছিক)</span>
                    </span>
                    {selectedTeacher && (
                      <button
                        type="button"
                        onClick={handleClearSelectedTeacher}
                        className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                      >
                        মুছুন
                      </button>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={teacherLookupQuery}
                      onChange={(e) => setTeacherLookupQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleLookupTeacher();
                        }
                      }}
                      placeholder="শিক্ষক আইডি (যেমন: 0203), ইমেইল বা নাম লিখুন..."
                      className="flex-1 px-3 py-2 border border-[#90CAF9] rounded-xl bg-white text-xs text-[#072B66] focus:outline-none focus:border-[#2196F3]"
                    />
                    <button
                      type="button"
                      disabled={lookingUpTeacher}
                      onClick={() => handleLookupTeacher()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D47A1] hover:bg-[#2196F3] text-white font-bold text-xs transition cursor-pointer disabled:opacity-60 shrink-0"
                    >
                      {lookingUpTeacher ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Search className="w-3.5 h-3.5" />
                      )}
                      <span>খুঁজুন</span>
                    </button>
                  </div>

                  {selectedTeacher && (
                    <div className="rounded-lg bg-white border border-emerald-300 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <p className="font-extrabold text-[#072B66] flex items-center gap-1.5">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{selectedTeacher.name}</span>
                          {selectedTeacher.teacherId && (
                            <span className="font-mono text-[10px] bg-[#E3F2FD] text-[#0D47A1] px-1.5 py-0.5 rounded">
                              {selectedTeacher.teacherId}
                            </span>
                          )}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {selectedTeacher.email}
                          {selectedTeacher.department ? ` • ${selectedTeacher.department}` : ""}
                        </p>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        শিক্ষকের ড্যাশবোর্ডে দৃশ্যমান হবে
                      </span>
                    </div>
                  )}

                  {teacherLookupResults.length > 0 && (
                    <div className="max-h-36 overflow-y-auto space-y-1.5 pt-1">
                      {teacherLookupResults.map((t) => (
                        <button
                          key={t._id}
                          type="button"
                          onClick={() => handleSelectTeacher(t)}
                          className="w-full text-left rounded-lg bg-white hover:bg-[#E3F2FD] border border-[#90CAF9]/60 px-3 py-2 flex items-center justify-between gap-2 transition cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-[#072B66] truncate">
                              {t.name}{" "}
                              {t.teacherId ? (
                                <span className="font-mono text-[10px] text-[#0D47A1]">
                                  ({t.teacherId})
                                </span>
                              ) : null}
                            </p>
                            <p className="text-[10px] text-slate-500 truncate">
                              {t.email} {t.department ? `• ${t.department}` : ""}
                            </p>
                          </div>
                          <span className="text-[10px] font-bold text-[#0D47A1] shrink-0">
                            নির্বাচন করুন
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {selectedTeacher && (
                    <div>
                      <label className="block text-[11px] font-bold text-[#0D47A1] mb-1">
                        বেতন / হাদিয়ার মাস (Salary Month)
                      </label>
                      <input
                        type="month"
                        value={formData.salaryMonth}
                        onChange={(e) =>
                          setFormData({ ...formData, salaryMonth: e.target.value })
                        }
                        className="w-full p-2 border border-[#90CAF9] rounded-xl bg-white text-xs text-[#072B66]"
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-slate-700 font-bold mb-1">
                    খাত / ক্যাটাগরি নির্বাচন করুন *
                  </label>
                  <select
                    required
                    value={formData.categoryId}
                    onChange={(e) => {
                      const selectedId = e.target.value;
                      const cat = categories.find((c) => c._id === selectedId);
                      setFormData({
                        ...formData,
                        categoryId: selectedId,
                        categoryName: cat ? cat.name : "",
                      });
                    }}
                    className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl bg-white text-xs font-semibold text-[#0D47A1]"
                  >
                    <option value="">খাত নির্বাচন করুন</option>
                    {categories
                      .filter((c) => c.type === entryType && c.isActive !== false)
                      .map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    টাকার পরিমাণ (Amount) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="যেমন: ৫০০০"
                    className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl text-xs bg-[#E3F2FD]/10 font-bold text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">কারেন্সি</label>
                  <select
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                    className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl bg-white text-xs"
                  >
                    <option value="BDT">BDT (টাকা ৳)</option>
                    <option value="USD">USD (ডলার $)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">তারিখ *</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl bg-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">পেমেন্ট মাধ্যম</label>
                  <select
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl bg-white text-xs"
                  >
                    <option value="ব্যাংক ট্রান্সফার">ব্যাংক ট্রান্সফার</option>
                    <option value="স্ট্রাইপ / কার্ড">স্ট্রাইপ / ভিসা / মাস্টারকার্ড</option>
                    <option value="ক্যাশ">ক্যাশ (Cash)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    {entryType === "income" ? "প্রদানকারীর নাম (Received From)" : "গ্রহীতার নাম (Paid To)"}
                  </label>
                  <input
                    type="text"
                    value={entryType === "income" ? formData.receivedFrom : formData.paidTo}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        [entryType === "income" ? "receivedFrom" : "paidTo"]: e.target.value,
                      })
                    }
                    placeholder="নাম লিখুন..."
                    className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl text-xs bg-[#E3F2FD]/10"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">রেফারেন্স / TrxID</label>
                  <input
                    type="text"
                    value={formData.reference}
                    onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                    placeholder="যেমন: TRX9281734"
                    className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl text-xs bg-[#E3F2FD]/10"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-slate-700 font-bold mb-1">বিবরণ / নোট</label>
                  <textarea
                    rows={2}
                    value={formData.note}
                    onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                    placeholder="লেনদেনের সংক্ষিপ্ত নোট বা বিস্তারিত..."
                    className="w-full p-2.5 border border-[#90CAF9]/60 rounded-xl text-xs bg-[#E3F2FD]/10"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEntryModalOpen(false)}
                  className="btn-outline py-2 px-4 text-xs"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={submittingEntry}
                  className={`py-2 px-6 rounded-xl font-bold text-xs text-white shadow-xs transition ${
                    entryType === "income"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-rose-600 hover:bg-rose-700"
                  }`}
                >
                  {entryType === "income" ? "আয় সংরক্ষণ করুন" : "ব্যয় সংরক্ষণ করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE INSTITUTIONAL VOUCHER MODAL */}
      {viewingVoucher && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-[#90CAF9]/60 space-y-4 max-h-[92vh] overflow-y-auto">
            {/* Modal Controls */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 print:hidden">
              <span className="text-xs font-bold text-[#0D47A1] flex items-center gap-1.5">
                <Printer className="w-4 h-4 text-[#2196F3]" />
                <span>অফিসিয়াল ক্যাশ/ব্যাংক ভাউচার রসিদ</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrint}
                  className="btn-primary py-1.5 px-3.5 text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>প্রিন্ট করুন</span>
                </button>
                <button
                  onClick={() => setViewingVoucher(null)}
                  className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Printable Voucher Paper Layout */}
            <div
              ref={voucherPrintRef}
              className="p-6 bg-white border-2 border-slate-300 rounded-xl space-y-5 text-slate-800 print:border-none print:p-0"
            >
              {/* Institution Header */}
              <div className="text-center space-y-1 border-b-2 border-slate-200 pb-4">
                <h2 className="text-xl font-black text-[#0D47A1] tracking-tight">
                  {siteConfig.documents.voucherHeaderEn}
                </h2>
                <p className="text-xs font-bold text-slate-600">
                  {siteConfig.documents.voucherHeaderBn}
                </p>
                <p className="text-[10px] text-slate-400">
                  {siteConfig.documents.voucherSubtitleBn}
                </p>
                <div className="pt-2">
                  <span
                    className={`inline-block px-3 py-1 text-xs font-black rounded-md border ${
                      viewingVoucher.type === "income"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                        : "bg-rose-50 text-rose-800 border-rose-300"
                    }`}
                  >
                    {viewingVoucher.type === "income" ? "জমা ভাউচার (CREDIT VOUCHER)" : "খরচ ভাউচার (DEBIT VOUCHER)"}
                  </span>
                </div>
              </div>

              {/* Voucher Meta */}
              <div className="flex justify-between items-center text-xs">
                <div>
                  <span className="text-slate-400">ভাউচার নম্বর:</span>
                  <p className="font-mono font-bold text-[#0D47A1] text-sm">
                    {viewingVoucher.voucherNo}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-slate-400">তারিখ:</span>
                  <p className="font-bold text-slate-800">{viewingVoucher.date}</p>
                </div>
              </div>

              {/* Transaction Particulars Table */}
              <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead className="bg-[#E3F2FD] text-[#0D47A1] font-bold">
                    <tr>
                      <th className="p-2.5">খাত ও বিবরণ</th>
                      <th className="p-2.5">পেমেন্ট মাধ্যম</th>
                      <th className="p-2.5 text-right">পরিমাণ</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="p-2.5">
                        <p className="font-bold text-[#0D47A1]">{viewingVoucher.categoryName}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{viewingVoucher.note || "—"}</p>
                        {viewingVoucher.receivedFrom && (
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            প্রাপ্তি: {viewingVoucher.receivedFrom}
                          </p>
                        )}
                        {viewingVoucher.paidTo && (
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            প্রদান: <span className="font-bold text-slate-700">{viewingVoucher.paidTo}</span>
                            {viewingVoucher.teacherId ? ` (শিক্ষক আইডি: ${viewingVoucher.teacherId})` : ""}
                          </p>
                        )}
                        {viewingVoucher.salaryMonth && (
                          <p className="text-[10px] text-[#0D47A1] font-semibold mt-0.5">
                            বেতন/হাদিয়ার মাস: {viewingVoucher.salaryMonth}
                          </p>
                        )}
                        {viewingVoucher.studentId && (
                          <p className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                            শিক্ষার্থী আইডি: {viewingVoucher.studentId}
                          </p>
                        )}
                      </td>
                      <td className="p-2.5">
                        <span className="font-semibold">{viewingVoucher.paymentMethod}</span>
                        {viewingVoucher.reference && (
                          <p className="text-[10px] text-slate-400 font-mono">
                            Ref: {viewingVoucher.reference}
                          </p>
                        )}
                      </td>
                      <td className="p-2.5 text-right font-black text-base text-[#0D47A1]">
                        ৳{Number(viewingVoucher.amount).toLocaleString("bn-BD")}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Signatures */}
              <div className="pt-8 grid grid-cols-3 gap-4 text-center text-[10px] text-slate-600">
                <div className="border-t border-slate-300 pt-1.5">
                  <p className="font-bold">প্রস্তুতকারী</p>
                  <p className="text-slate-400">{viewingVoucher.createdBy || "অ্যাকাউন্ট্যান্ট"}</p>
                </div>
                <div className="border-t border-slate-300 pt-1.5">
                  <p className="font-bold">যাচাইকারী</p>
                  <p className="text-slate-400">হিসাবরক্ষণ কর্মকর্তা</p>
                </div>
                <div className="border-t border-slate-300 pt-1.5">
                  <p className="font-bold">অনুমোদনকারী</p>
                  <p className="text-slate-400">পরিচালক / সুপার অ্যাডমিন</p>
                </div>
              </div>
            </div>

            {/* Close Button */}
            <div className="flex justify-end pt-2 print:hidden">
              <button
                onClick={() => setViewingVoucher(null)}
                className="btn-outline py-1.5 px-4 text-xs"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GMAIL-VERIFIED PERMANENT VOUCHER DELETE MODAL */}
      {deleteTargetTx && (
        <div
          className="fixed inset-0 z-50 bg-[#072B66]/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={closeDeleteModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-md w-full overflow-hidden border border-[#90CAF9]/80 shadow-[0_24px_60px_-15px_rgba(7,43,102,0.38)]"
          >
            {/* Dark Navy Warning Header */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] px-6 py-5 text-white">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
              />
              <div className="relative z-10 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-300/40 text-rose-200 flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-white/20 px-2.5 py-0.5 text-[10px] font-bold text-[#E3F2FD]">
                      <Lock className="w-3 h-3 text-[#90CAF9]" />
                      <span>স্থায়ী ডিলিট সুরক্ষা যাচাই</span>
                    </span>
                    <h3 className="text-base font-extrabold text-white mt-1">
                      ভাউচার মুছে ফেলার নিশ্চিতকরণ
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeDeleteModal}
                  disabled={deletingTx}
                  className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer disabled:opacity-50"
                  aria-label="বন্ধ করুন"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleConfirmDeleteTransaction} className="p-6 space-y-4 text-xs">
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-rose-900 leading-relaxed">
                <p className="font-extrabold text-rose-700 mb-1">
                  সতর্কতা: এই ভাউচারটি স্থায়ীভাবে মুছে ফেলা হবে!
                </p>
                <p className="text-[11px] text-rose-800/90">
                  একবার মুছে ফেলা হলে এই আর্থিক লেনদেন এবং ভাউচার রেকর্ডটি আর পুনরুদ্ধার করা সম্ভব হবে না।
                </p>
              </div>

              {/* Target Voucher Summary */}
              <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/70 p-3.5 grid grid-cols-2 gap-2.5">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 block">ভাউচার নম্বর</span>
                  <span className="font-mono font-extrabold text-[#072B66]">
                    {deleteTargetTx.voucherNo || "—"}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-slate-500 block">টাকার পরিমাণ</span>
                  <span
                    className={`font-black text-sm ${
                      deleteTargetTx.type === "income" ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    ৳{Number(deleteTargetTx.amount || 0).toLocaleString("bn-BD")}
                  </span>
                </div>
                <div className="col-span-2 pt-1.5 border-t border-[#90CAF9]/40 flex items-center justify-between gap-2 text-[11px] text-slate-600">
                  <span className="font-bold text-[#0D47A1] truncate">
                    {deleteTargetTx.categoryName || "লেনদেন"}
                  </span>
                  <span className="shrink-0">{deleteTargetTx.date || "—"}</span>
                </div>
              </div>

              {/* Logged-in User Gmail Verification Gate */}
              <div className="space-y-2">
                <div className="rounded-2xl bg-[#E3F2FD]/65 border border-[#90CAF9]/80 px-3.5 py-2.5 flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#0D47A1] shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold text-[#0D47A1] block">
                      আপনার লগইনকৃত ইমেইল / Gmail আইডি
                    </span>
                    <span className="font-ubuntu-sans font-extrabold text-xs text-[#072B66] break-all">
                      {activeUserEmail || "ইমেইল পাওয়া যায়নি"}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-[#072B66] mb-1.5">
                    স্থায়ীভাবে মুছে ফেলতে নিচে আপনার সঠিক Gmail আইডিটি হুবহু লিখুন:
                  </label>
                  <input
                    type="email"
                    value={deleteConfirmEmail}
                    onChange={(e) => setDeleteConfirmEmail(e.target.value)}
                    placeholder={activeUserEmail || "yourname@gmail.com"}
                    autoComplete="off"
                    spellCheck={false}
                    className={`w-full px-3.5 py-2.5 rounded-2xl border text-xs font-ubuntu-sans focus:outline-none focus:ring-2 transition ${
                      isDeleteEmailMatched
                        ? "border-emerald-400 bg-emerald-50/40 text-emerald-900 focus:ring-emerald-200"
                        : "border-[#90CAF9] bg-white text-[#072B66] focus:border-[#2196F3] focus:ring-[#2196F3]/20"
                    }`}
                  />
                  {deleteConfirmEmail.trim().length > 0 && !isDeleteEmailMatched && (
                    <p className="text-[11px] text-rose-600 font-semibold mt-1">
                      টাইপ করা ইমেইলটি আপনার লগইনকৃত Gmail আইডির সাথে মিলছে না।
                    </p>
                  )}
                  {isDeleteEmailMatched && (
                    <p className="text-[11px] text-emerald-700 font-bold mt-1 flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>ইমেইল যাচাই সফল হয়েছে — এখন আপনি মুছে ফেলতে পারবেন।</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Action Footer — Final Delete Button Hidden Until Exact Match */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={closeDeleteModal}
                  disabled={deletingTx}
                  className="px-4 py-2.5 rounded-xl border border-[#90CAF9] text-[#0D47A1] hover:bg-[#E3F2FD] font-bold text-xs transition cursor-pointer disabled:opacity-50"
                >
                  বাতিল করুন
                </button>

                {isDeleteEmailMatched ? (
                  <button
                    type="submit"
                    disabled={deletingTx}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs shadow-sm transition cursor-pointer disabled:opacity-60"
                  >
                    {deletingTx ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    <span>নিশ্চিত করুন / Delete Voucher</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 text-slate-400 font-bold text-[11px] select-none">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Gmail মিলালে ডিলিট বোতাম চালু হবে</span>
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
