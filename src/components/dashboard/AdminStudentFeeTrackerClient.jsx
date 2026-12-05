"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  BarChart3,
  Users,
  CheckCircle2,
  AlertCircle,
  Mail,
  Send,
  Search,
  RefreshCw,
  Calendar,
  Loader2,
  Maximize2,
  X,
  Wallet,
  Sparkles,
  PlusCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";

const toBengaliNum = (num) => {
  const digits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(num ?? 0).replace(/\d/g, (d) => digits[Number(d)]);
};

export default function AdminStudentFeeTrackerClient({ initialData }) {
  const [month, setMonth] = useState(
    initialData?.month ||
      `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`
  );
  const [data, setData] = useState(
    initialData || {
      month: "",
      summary: {
        totalStudents: 0,
        paidCount: 0,
        unpaidCount: 0,
        totalCollected: 0,
        totalDue: 0,
        collectionRate: 0,
      },
      students: [],
      monthlyTrend: [],
    }
  );
  const [loading, setLoading] = useState(false);
  const [statusTab, setStatusTab] = useState("all"); // "all" | "unpaid" | "paid"
  const [searchTerm, setSearchTerm] = useState("");
  const [chartMetric, setChartMetric] = useState("amount"); // "amount" | "count"
  const [chartModalOpen, setChartModalOpen] = useState(false);

  const [remindingKey, setRemindingKey] = useState(null);
  const [remindedKeys, setRemindedKeys] = useState([]);
  const [bulkReminding, setBulkReminding] = useState(false);
  const [recordingKey, setRecordingKey] = useState(null);

  const fetchFeeStatus = async (targetMonth = month) => {
    setLoading(true);
    try {
      const res = await fetch(
        buildApiUrl(`/api/finance/student-fee-status?month=${encodeURIComponent(targetMonth)}`),
        { headers: buildClientAuthHeaders(), cache: "no-store" }
      );
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        setData({
          month: json.month || targetMonth,
          summary: json.summary || data.summary,
          students: Array.isArray(json.students) ? json.students : [],
          monthlyTrend: Array.isArray(json.monthlyTrend) ? json.monthlyTrend : [],
        });
      } else {
        toast.error(json.message || "ফি তথ্য লোড করা যায়নি।");
      }
    } catch (err) {
      console.error("Fetch student fee status error:", err);
      toast.error("সার্ভার সংযোগে সমস্যা হয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  const handleMonthChange = (nextMonth) => {
    setMonth(nextMonth);
    setRemindedKeys([]);
    fetchFeeStatus(nextMonth);
  };

  const students = useMemo(
    () => (Array.isArray(data.students) ? data.students : []),
    [data.students]
  );

  const unpaidStudents = useMemo(
    () => students.filter((s) => s.status === "unpaid"),
    [students]
  );

  const filteredStudents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return students.filter((s) => {
      const matchesTab = statusTab === "all" || s.status === statusTab;
      const matchesSearch =
        !q ||
        (s.name || "").toLowerCase().includes(q) ||
        (s.studentId || "").toLowerCase().includes(q) ||
        (s.email || "").toLowerCase().includes(q) ||
        (s.guardianEmail || "").toLowerCase().includes(q) ||
        (s.courseTitle || "").toLowerCase().includes(q);
      return matchesTab && matchesSearch;
    });
  }, [students, statusTab, searchTerm]);

  const handleRemindSingle = async (student) => {
    const key = student.email || student.studentUserId || student.studentId;
    if (!student.guardianEmail) {
      toast.error("এই শিক্ষার্থীর গার্ডিয়ানের ইমেইল পাওয়া যায়নি।");
      return;
    }

    setRemindingKey(key);
    try {
      const res = await fetch(buildApiUrl("/api/finance/remind-guardian"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          month,
          studentName: student.name,
          studentId: student.studentId,
          guardianEmail: student.guardianEmail,
          courseTitle: student.courseTitle,
          dueAmount: student.dueAmount || student.expectedFee,
          currency: student.currency || "BDT",
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        toast.success(json.message || "গার্ডিয়ানকে রিমাইন্ডার মেইল পাঠানো হয়েছে!");
        setRemindedKeys((prev) => Array.from(new Set([...prev, key])));
      } else {
        toast.error(json.message || "রিমাইন্ডার মেইল পাঠানো সম্ভব হয়নি।");
      }
    } catch (err) {
      console.error("Remind guardian error:", err);
      toast.error("সার্ভার সংযোগে ত্রুটি হয়েছে।");
    } finally {
      setRemindingKey(null);
    }
  };

  const handleBulkRemind = async () => {
    const eligible = unpaidStudents.filter((s) => s.guardianEmail && s.guardianEmail.includes("@"));
    if (eligible.length === 0) {
      toast.info("এই মাসে বকেয়া কোনো শিক্ষার্থীর গার্ডিয়ান ইমেইল পাওয়া যায়নি।");
      return;
    }

    setBulkReminding(true);
    try {
      const res = await fetch(buildApiUrl("/api/finance/remind-guardian"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          month,
          recipients: eligible.map((s) => ({
            studentName: s.name,
            studentId: s.studentId,
            guardianEmail: s.guardianEmail,
            courseTitle: s.courseTitle,
            dueAmount: s.dueAmount || s.expectedFee,
            currency: s.currency || "BDT",
          })),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        toast.success(json.message || `${json.sentCount} জন গার্ডিয়ানকে মেইল পাঠানো হয়েছে!`);
        setRemindedKeys((prev) =>
          Array.from(
            new Set([
              ...prev,
              ...eligible.map((s) => s.email || s.studentUserId || s.studentId),
            ])
          )
        );
      } else {
        toast.error(json.message || "বাল্ক মেইল পাঠানো সম্ভব হয়নি।");
      }
    } catch (err) {
      console.error("Bulk remind error:", err);
      toast.error("সার্ভার সংযোগে ত্রুটি হয়েছে।");
    } finally {
      setBulkReminding(false);
    }
  };

  // Quick one-click Mark as Paid (records income voucher & refreshes chart + table live)
  const handleQuickMarkPaid = async (student) => {
    const key = student.email || student.studentUserId || student.studentId;
    setRecordingKey(key);
    try {
      const todayIso = new Date().toISOString().split("T")[0];
      const paymentDate = todayIso.startsWith(month) ? todayIso : `${month}-01`;
      const res = await fetch(buildApiUrl("/api/finance/transactions"), {
        method: "POST",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({
          type: "income",
          categoryName: "মাসিক টিউশন ফি (Monthly Tuition Fee)",
          amount: Number(student.dueAmount || student.expectedFee || 2000),
          currency: student.currency || "BDT",
          date: paymentDate,
          salaryMonth: month,
          paymentMethod: "ব্যাংক ট্রান্সফার",
          receivedFrom: student.name,
          recipientUserId: student.studentUserId || "",
          recipientRole: "student",
          recipientEmail: student.email || "",
          studentId: student.studentId || "",
          courseTitle: student.courseTitle || "",
          note: `${student.courseTitle || "কোর্স"} — মাসিক ফি (${month})`,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        toast.success(`${student.name}-এর ${month} মাসের ফি পরিশোধিত হিসেবে লিপিবদ্ধ হয়েছে!`);
        await fetchFeeStatus(month);
      } else {
        toast.error(json.message || "ফি লিপিবদ্ধ করা যায়নি।");
      }
    } catch (err) {
      console.error("Quick record fee error:", err);
      toast.error("সার্ভার সংযোগে সমস্যা হয়েছে।");
    } finally {
      setRecordingKey(null);
    }
  };

  const summary = data.summary || {};
  const trendData = Array.isArray(data.monthlyTrend) ? data.monthlyTrend : [];

  const renderBarChart = (height = 300) => (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={trendData}
          margin={{ top: 12, right: 16, left: 4, bottom: 8 }}
          barGap={8}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E3F2FD" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "#072B66", fontSize: 11, fontWeight: 700 }}
            axisLine={{ stroke: "#90CAF9" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#475569", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: "16px",
              border: "1px solid #90CAF9",
              boxShadow: "0 12px 30px -10px rgba(13,71,161,0.2)",
              fontSize: "12px",
            }}
            formatter={(value, name) => [
              chartMetric === "amount"
                ? `৳${Number(value || 0).toLocaleString("bn-BD")}`
                : `${toBengaliNum(value || 0)} জন`,
              name,
            ]}
          />
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
          {chartMetric === "amount" ? (
            <>
              <Bar
                dataKey="collected"
                name="আদায়কৃত ফি (৳)"
                fill="#0D47A1"
                radius={[8, 8, 0, 0]}
                maxBarSize={38}
              />
              <Bar
                dataKey="due"
                name="বকেয়া ফি (৳)"
                fill="#E11D48"
                radius={[8, 8, 0, 0]}
                maxBarSize={38}
              />
            </>
          ) : (
            <>
              <Bar
                dataKey="paidCount"
                name="পরিশোধিত শিক্ষার্থী"
                fill="#059669"
                radius={[8, 8, 0, 0]}
                maxBarSize={38}
              />
              <Bar
                dataKey="unpaidCount"
                name="বকেয়া শিক্ষার্থী"
                fill="#E11D48"
                radius={[8, 8, 0, 0]}
                maxBarSize={38}
              />
            </>
          )}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );

  return (
    <div className="space-y-6 font-bornomala pb-10">
      {/* Dark Navy Editorial Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] p-6 sm:p-8 text-white shadow-[0_18px_40px_-15px_rgba(13,71,161,0.28)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
        />
        <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3.5 py-1 text-[11px] font-bold text-[#E3F2FD]">
              <Sparkles className="w-3.5 h-3.5 text-[#90CAF9]" />
              <span>রিয়েল-টাইম শিক্ষার্থী ফি ট্র্যাকার ও গার্ডিয়ান নোটিফিকেশন</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2.5">
              <BarChart3 className="w-7 h-7 text-[#90CAF9] shrink-0" />
              <span>শিক্ষার্থী মাসিক ফি স্ট্যাটাস ও বার চার্ট</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#E3F2FD]/85 leading-relaxed">
              মাসভিত্তিক পরিশোধিত ও বকেয়া শিক্ষার্থীদের পূর্ণ তালিকা, ৬ মাসের রিয়েল-টাইম তুলনামূলক বার চার্ট এবং গার্ডিয়ানকে এক-ক্লিক ইমেইল অনুস্মারক।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="inline-flex items-center gap-2 rounded-xl bg-white/15 border border-white/25 px-3 py-2 text-xs font-bold">
              <Calendar className="w-4 h-4 text-[#90CAF9]" />
              <input
                type="month"
                value={month}
                onChange={(e) => handleMonthChange(e.target.value)}
                className="bg-transparent text-white font-ubuntu-sans font-bold focus:outline-none cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={() => setChartModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-2.5 text-xs font-bold text-white transition cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#90CAF9]" />
              <span>বড় চার্ট মডাল</span>
            </button>

            <button
              type="button"
              disabled={bulkReminding || unpaidStudents.length === 0}
              onClick={handleBulkRemind}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white text-[#072B66] hover:bg-[#E3F2FD] px-4 py-2.5 text-xs font-extrabold shadow-md transition cursor-pointer disabled:opacity-50"
            >
              {bulkReminding ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#2196F3]" />
              ) : (
                <Send className="w-4 h-4 text-[#2196F3]" />
              )}
              <span>বকেয়া সকলকে মেইল ({toBengaliNum(unpaidStudents.length)})</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Asymmetric Bento Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-3xl bg-white border border-emerald-200 p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] hover:-translate-y-1 transition-all duration-300 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500">পরিশোধিত শিক্ষার্থী</span>
            <h3 className="text-2xl font-black text-emerald-700 mt-1">
              {toBengaliNum(summary.paidCount || 0)} জন
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              মোট {toBengaliNum(summary.totalStudents || 0)} জনের মধ্যে
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="rounded-3xl bg-[#F4F9FF] border border-rose-200 p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] hover:-translate-y-1 transition-all duration-300 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500">বকেয়া শিক্ষার্থী</span>
            <h3 className="text-2xl font-black text-rose-700 mt-1">
              {toBengaliNum(summary.unpaidCount || 0)} জন
            </h3>
            <p className="text-[11px] text-rose-600 font-semibold mt-0.5">
              অনুস্মারক পাঠানোর যোগ্য
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-[#90CAF9]/80 p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.12)] hover:-translate-y-1 transition-all duration-300 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500">আদায়কৃত ফি ({month})</span>
            <h3 className="text-2xl font-black text-[#0D47A1] mt-1">
              ৳{Number(summary.totalCollected || 0).toLocaleString("bn-BD")}
            </h3>
            <p className="text-[11px] text-emerald-700 font-bold mt-0.5">
              আদায়ের হার: {toBengaliNum(summary.collectionRate || 0)}%
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center">
            <Wallet className="w-6 h-6 text-[#2196F3]" />
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#072B66] to-[#0D47A1] text-white p-5 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.22)] hover:-translate-y-1 transition-all duration-300 flex items-center justify-between">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
          />
          <div className="relative z-10">
            <span className="text-xs font-bold text-[#90CAF9]">মোট বকেয়া পরিমাণ</span>
            <h3 className="text-2xl font-black text-white mt-1">
              ৳{Number(summary.totalDue || 0).toLocaleString("bn-BD")}
            </h3>
            <p className="text-[11px] text-[#E3F2FD]/80 mt-0.5">মাস: {month}</p>
          </div>
          <div className="relative z-10 w-12 h-12 rounded-2xl bg-white/15 text-[#90CAF9] flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Real-Time Interactive Bar Chart Card */}
      <div className="rounded-3xl bg-white border border-[#90CAF9]/75 p-6 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#90CAF9]/40">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#072B66] flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#2196F3]" />
              <span>৬ মাসের রিয়েল-টাইম ফি আদায় ও বকেয়া তুলনামূলক বার চার্ট</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              ফি পরিশোধ রেকর্ড করার সাথে সাথে চার্ট ও পরিসংখ্যান তাৎক্ষণিক আপডেট হয়
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-[#F4F9FF] border border-[#90CAF9]/70 p-1">
              <button
                type="button"
                onClick={() => setChartMetric("amount")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  chartMetric === "amount" ? "bg-[#0D47A1] text-white" : "text-[#072B66]"
                }`}
              >
                টাকার পরিমাণ (৳)
              </button>
              <button
                type="button"
                onClick={() => setChartMetric("count")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  chartMetric === "count" ? "bg-[#0D47A1] text-white" : "text-[#072B66]"
                }`}
              >
                শিক্ষার্থী সংখ্যা
              </button>
            </div>

            <button
              type="button"
              onClick={() => fetchFeeStatus(month)}
              disabled={loading}
              className="p-2 rounded-xl border border-[#90CAF9] bg-[#F4F9FF] hover:bg-[#E3F2FD] text-[#0D47A1] transition cursor-pointer disabled:opacity-60"
              title="রিফ্রেশ করুন"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {renderBarChart(290)}
      </div>

      {/* Paid vs Unpaid Detailed Student Table */}
      <div className="rounded-3xl bg-white border border-[#90CAF9]/75 shadow-[0_18px_40px_-15px_rgba(13,71,161,0.14)] overflow-hidden">
        <div className="p-5 bg-[#F4F9FF] border-b border-[#90CAF9]/50 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all", label: `সকল শিক্ষার্থী (${toBengaliNum(students.length)})` },
              { id: "unpaid", label: `বকেয়া (${toBengaliNum(summary.unpaidCount || 0)})` },
              { id: "paid", label: `পরিশোধিত (${toBengaliNum(summary.paidCount || 0)})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  statusTab === tab.id
                    ? "bg-[#0D47A1] text-white shadow-xs"
                    : "bg-white text-[#072B66] border border-[#90CAF9]/70 hover:bg-[#E3F2FD]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="নাম, আইডি, কোর্স বা ইমেইল..."
                className="w-full rounded-2xl border border-[#90CAF9] bg-white pl-9 pr-4 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#2196F3]"
              />
              <Search className="w-4 h-4 text-[#2196F3] absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
            <Link
              href="/dashboard/admin/finance"
              className="hidden sm:inline-flex items-center gap-1 rounded-xl border border-[#90CAF9] bg-white hover:bg-[#E3F2FD] px-3 py-2 text-xs font-bold text-[#0D47A1] transition shrink-0"
            >
              <span>লেজার হাব</span>
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#2196F3]" />
            <span>মাসিক ফি তালিকা লোড হচ্ছে...</span>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500 space-y-2">
            <Users className="w-9 h-9 text-[#90CAF9] mx-auto" />
            <p className="font-bold text-[#072B66]">এই ফিল্টারে কোনো শিক্ষার্থী পাওয়া যায়নি।</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#E3F2FD]/60 text-[#072B66] border-b border-[#90CAF9]/50">
                  <th className="p-3.5 font-extrabold">শিক্ষার্থী ও আইডি</th>
                  <th className="p-3.5 font-extrabold">কোর্স</th>
                  <th className="p-3.5 font-extrabold">গার্ডিয়ান ইমেইল ও ফোন</th>
                  <th className="p-3.5 font-extrabold">নির্ধারিত / পরিশোধিত</th>
                  <th className="p-3.5 font-extrabold">অবস্থা</th>
                  <th className="p-3.5 font-extrabold text-right">কার্যক্রম</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((st, idx) => {
                  const key = st.email || st.studentUserId || st.studentId || String(idx);
                  const isPaid = st.status === "paid";
                  const isSending = remindingKey === key;
                  const alreadySent = remindedKeys.includes(key);
                  const isRecording = recordingKey === key;

                  return (
                    <tr key={key} className="hover:bg-[#F4F9FF]/70 transition">
                      <td className="p-3.5">
                        <div className="font-extrabold text-[#072B66]">{st.name}</div>
                        <span className="font-mono text-[10px] font-bold bg-[#E3F2FD] text-[#0D47A1] px-2 py-0.5 rounded-full inline-block mt-0.5">
                          ID: {st.studentId || "N/A"}
                        </span>
                      </td>
                      <td className="p-3.5 font-semibold text-slate-700 max-w-[200px] truncate">
                        {st.courseTitle}
                      </td>
                      <td className="p-3.5">
                        <div className="font-ubuntu-sans text-slate-700 break-all">
                          {st.guardianEmail || "—"}
                        </div>
                        {st.phone && (
                          <div className="text-[10px] text-slate-500 font-ubuntu-sans">
                            {st.phone}
                          </div>
                        )}
                      </td>
                      <td className="p-3.5">
                        <div className="font-extrabold text-[#072B66]">
                          নির্ধারিত: ৳{Number(st.expectedFee || 0).toLocaleString("bn-BD")}
                        </div>
                        {isPaid ? (
                          <div className="text-[11px] font-bold text-emerald-700">
                            পরিশোধিত: ৳{Number(st.paidAmount || 0).toLocaleString("bn-BD")}
                          </div>
                        ) : (
                          <div className="text-[11px] font-bold text-rose-600">
                            বকেয়া: ৳{Number(st.dueAmount || st.expectedFee || 0).toLocaleString("bn-BD")}
                          </div>
                        )}
                      </td>
                      <td className="p-3.5">
                        {isPaid ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>পরিশোধিত</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-1 text-[11px] font-extrabold text-rose-700">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>বকেয়া</span>
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 text-right">
                        {isPaid ? (
                          <span className="text-[11px] font-semibold text-slate-500">
                            {st.voucherNo ? `ভাউচার: ${st.voucherNo}` : st.lastPaymentDate || "সম্পন্ন"}
                          </span>
                        ) : (
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            <button
                              type="button"
                              disabled={isRecording}
                              onClick={() => handleQuickMarkPaid(st)}
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer disabled:opacity-60"
                              title="এই মাসের ফি পরিশোধিত হিসেবে লিপিবদ্ধ করুন"
                            >
                              {isRecording ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <PlusCircle className="w-3.5 h-3.5" />
                              )}
                              <span>পরিশোধ রেকর্ড</span>
                            </button>
                            <button
                              type="button"
                              disabled={isSending || !st.guardianEmail}
                              onClick={() => handleRemindSingle(st)}
                              className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-bold transition cursor-pointer disabled:opacity-50 ${
                                alreadySent
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                  : "bg-[#0D47A1] hover:bg-[#2196F3] text-white shadow-2xs"
                              }`}
                            >
                              {isSending ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Mail className="w-3.5 h-3.5" />
                              )}
                              <span>{alreadySent ? "মেইল পাঠানো হয়েছে" : "গার্ডিয়ানকে মেইল পাঠান"}</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* EXPANDED REAL-TIME BAR CHART & SUMMARY MODAL */}
      {chartModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#072B66]/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setChartModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto border border-[#90CAF9]/80 shadow-2xl"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-[#072B66] via-[#0D47A1] to-[#1565C0] px-6 py-5 text-white flex items-center justify-between gap-3">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-lattice-dark opacity-70"
              />
              <div className="relative z-10">
                <span className="text-[10px] font-bold text-[#90CAF9] uppercase tracking-wider">
                  মাসিক বিশ্লেষণ মডাল • {month}
                </span>
                <h3 className="text-lg font-extrabold text-white">
                  রিয়েল-টাইম শিক্ষার্থী ফি আদায় ও বকেয়া বার চার্ট
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setChartModalOpen(false)}
                className="relative z-10 p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="rounded-2xl bg-[#F4F9FF] border border-[#90CAF9]/70 p-3.5">
                  <span className="text-slate-500 block text-[11px]">পরিশোধিত</span>
                  <strong className="text-lg font-black text-emerald-700">
                    {toBengaliNum(summary.paidCount || 0)} জন
                  </strong>
                </div>
                <div className="rounded-2xl bg-rose-50/70 border border-rose-200 p-3.5">
                  <span className="text-slate-500 block text-[11px]">বকেয়া</span>
                  <strong className="text-lg font-black text-rose-700">
                    {toBengaliNum(summary.unpaidCount || 0)} জন
                  </strong>
                </div>
                <div className="rounded-2xl bg-[#E3F2FD]/60 border border-[#90CAF9]/70 p-3.5">
                  <span className="text-slate-500 block text-[11px]">আদায়কৃত</span>
                  <strong className="text-lg font-black text-[#0D47A1]">
                    ৳{Number(summary.totalCollected || 0).toLocaleString("bn-BD")}
                  </strong>
                </div>
                <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-3.5">
                  <span className="text-slate-500 block text-[11px]">আদায়ের হার</span>
                  <strong className="text-lg font-black text-amber-800">
                    {toBengaliNum(summary.collectionRate || 0)}%
                  </strong>
                </div>
              </div>

              {renderBarChart(360)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
