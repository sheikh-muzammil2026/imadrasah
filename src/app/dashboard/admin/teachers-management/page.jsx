"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Briefcase,
  Users,
  CalendarCheck2,
  CalendarX2,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Trash2,
  Eye,
  Check,
  X,
  RefreshCw,
  AlertCircle,
  User,
  Globe2,
  MessageSquare,
  Award,
  BookOpen,
  FileText,
  Download,
  ExternalLink,
  ChevronRight,
  UserCheck,
  UserX,
  Phone,
  Mail,
  Calendar,
  Sparkles,
  ShieldAlert,
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";
import { getCurrentUser } from "@/lib/store";

function TeachersManagementContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "teachers";
  const [activeTab, setActiveTab] = useState(initialTab);

  // Sync tab if URL param changes
  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam) setActiveTab(tabParam);
  }, [searchParams]);

  // Tab 1: Teachers Directory
  const [teachers, setTeachers] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(false);
  const [teacherSearch, setTeacherSearch] = useState("");
  const [teacherStatusFilter, setTeacherStatusFilter] = useState("all");
  const [togglingStatusId, setTogglingStatusId] = useState(null);

  // Tab 2: Applications & CVs
  const [applications, setApplications] = useState([]);
  const [loadingApplications, setLoadingApplications] = useState(false);
  const [appSearch, setAppSearch] = useState("");
  const [appStatusFilter, setAppStatusFilter] = useState("all");
  const [selectedApp, setSelectedApp] = useState(null);
  const [rejectingApp, setRejectingApp] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [processingAppId, setProcessingAppId] = useState(null);

  // Tab 3: Attendance State
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [attendanceStats, setAttendanceStats] = useState({});
  const [attendanceDateFilter, setAttendanceDateFilter] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [loadingAttendance, setLoadingAttendance] = useState(false);

  // Tab 4: Leaves State
  const [leaves, setLeaves] = useState([]);
  const [leaveStats, setLeaveStats] = useState({});
  const [leaveStatusFilter, setLeaveStatusFilter] = useState("all");
  const [loadingLeaves, setLoadingLeaves] = useState(false);
  const [reviewingLeave, setReviewingLeave] = useState(null);
  const [leaveRemarks, setLeaveRemarks] = useState("");
  const [processingLeaveId, setProcessingLeaveId] = useState(null);

  // 1. Fetch Teachers
  const fetchTeachers = async () => {
    setLoadingTeachers(true);
    try {
      const res = await fetch("/api/users/users?role=teacher");
      if (res.ok) {
        const data = await res.json().catch(() => []);
        setTeachers(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Failed to fetch teachers:", err);
      toast.error("শিক্ষক তালিকা লোড করতে সমস্যা হয়েছে।");
    } finally {
      setLoadingTeachers(false);
    }
  };

  // 2. Fetch Applications
  const fetchApplications = async () => {
    setLoadingApplications(true);
    try {
      const user = getCurrentUser();
      const res = await fetch("/api/teacher-applications", {
        headers: {
          "x-user-id": user?.id || "",
          "x-user-role": user?.role || "admin",
          "x-user-email": user?.email || "",
        },
      });
      const data = await res.json().catch(() => ({}));
      if (data.success && Array.isArray(data.applications)) {
        setApplications(data.applications);
      }
    } catch (err) {
      console.error("Failed to fetch applications:", err);
      toast.error("চাকরির আবেদন তালিকা লোড করা যায়নি।");
    } finally {
      setLoadingApplications(false);
    }
  };

  // 3. Fetch Attendance
  const fetchAttendance = async (date) => {
    setLoadingAttendance(true);
    try {
      const targetDate = date || attendanceDateFilter;
      const res = await fetch(`/api/teacher-attendance?date=${targetDate}`);
      const data = await res.json().catch(() => ({}));
      if (data.success) {
        setAttendanceRecords(Array.isArray(data.records) ? data.records : []);
        setAttendanceStats(data.stats || {});
      }
    } catch (err) {
      console.error("Failed to fetch attendance:", err);
    } finally {
      setLoadingAttendance(false);
    }
  };

  // 4. Fetch Leaves
  const fetchLeaves = async (status = "all") => {
    setLoadingLeaves(true);
    try {
      const url = status && status !== "all" ? `/api/teacher-leaves?status=${status}` : "/api/teacher-leaves";
      const res = await fetch(url);
      const data = await res.json().catch(() => ({}));
      if (data.success) {
        setLeaves(Array.isArray(data.leaves) ? data.leaves : []);
        setLeaveStats(data.stats || {});
      }
    } catch (err) {
      console.error("Failed to fetch leaves:", err);
    } finally {
      setLoadingLeaves(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
    fetchApplications();
    fetchAttendance();
    fetchLeaves();
  }, []);

  // Toggle Teacher Account Status
  const handleToggleTeacherStatus = async (teacherId, currentStatus) => {
    const nextStatus = currentStatus === "active" ? "inactive" : "active";
    setTogglingStatusId(teacherId);
    try {
      const res = await fetch(`/api/users/users/${teacherId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(`শিক্ষকের অ্যাকাউন্ট সফলভাবে ${nextStatus === "active" ? "সক্রিয়" : "নিষ্ক্রিয়"} করা হয়েছে।`);
        setTeachers((prev) =>
          prev.map((t) => (t._id === teacherId || t.id === teacherId ? { ...t, status: nextStatus } : t))
        );
      } else {
        toast.error(data.message || "স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error("Toggle teacher status error:", err);
      toast.error("সার্ভার সংযোগে ত্রুটি।");
    } finally {
      setTogglingStatusId(null);
    }
  };

  // Application Actions
  const handleApproveApp = async (appId) => {
    setProcessingAppId(appId);
    try {
      const res = await fetch(`/api/teacher-applications/${appId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "approved" }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success("শিক্ষক আবেদনটি অনুমোদিত হয়েছে!");
        setApplications((prev) =>
          prev.map((a) => (a._id === appId || a.id === appId ? { ...a, status: "approved" } : a))
        );
        if (selectedApp && (selectedApp._id === appId || selectedApp.id === appId)) {
          setSelectedApp((prev) => ({ ...prev, status: "approved" }));
        }
      } else {
        toast.error(data.message || "অনুমোদন ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error("Approve app error:", err);
      toast.error("সার্ভার ত্রুটি।");
    } finally {
      setProcessingAppId(null);
    }
  };

  const submitRejectApp = async () => {
    if (!rejectingApp) return;
    const appId = rejectingApp._id || rejectingApp.id;
    setProcessingAppId(appId);
    try {
      const res = await fetch(`/api/teacher-applications/${appId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "rejected",
          rejectReason: rejectReason.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.info("আবেদনটি বাতিল করা হয়েছে।");
        setApplications((prev) =>
          prev.map((a) =>
            a._id === appId || a.id === appId
              ? { ...a, status: "rejected", rejectReason: rejectReason.trim() }
              : a
          )
        );
        setRejectingApp(null);
        setRejectReason("");
      } else {
        toast.error(data.message || "বাতিল করতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error("Reject app error:", err);
      toast.error("সার্ভার ত্রুটি।");
    } finally {
      setProcessingAppId(null);
    }
  };

  const handleDeleteApp = async (appId) => {
    if (!confirm("আপনি কি নিশ্চিতভাবে এই চাকরির আবেদনটি মুছে ফেলতে চান?")) return;
    setProcessingAppId(appId);
    try {
      const res = await fetch(`/api/teacher-applications/${appId}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success("আবেদন সফলভাবে মুছে ফেলা হয়েছে।");
        setApplications((prev) => prev.filter((a) => a._id !== appId && a.id !== appId));
        if (selectedApp && (selectedApp._id === appId || selectedApp.id === appId)) {
          setSelectedApp(null);
        }
      } else {
        toast.error(data.message || "মুছতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error("Delete app error:", err);
      toast.error("সার্ভার ত্রুটি।");
    } finally {
      setProcessingAppId(null);
    }
  };

  // Leave Actions
  const handleUpdateLeaveStatus = async (leaveId, status, remarks = "") => {
    setProcessingLeaveId(leaveId);
    try {
      const res = await fetch(`/api/teacher-leaves/${leaveId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, adminRemarks: remarks }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(`ছুটির আবেদনটি ${status === "approved" ? "অনুমোদিত" : "বাতিল"} করা হয়েছে।`);
        setLeaves((prev) =>
          prev.map((l) => (l._id === leaveId || l.id === leaveId ? { ...l, status, adminRemarks: remarks } : l))
        );
        setReviewingLeave(null);
        setLeaveRemarks("");
      } else {
        toast.error(data.message || "আপডেট ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error("Leave update error:", err);
      toast.error("সার্ভার ত্রুটি।");
    } finally {
      setProcessingLeaveId(null);
    }
  };

  // Filters
  const filteredTeachers = teachers.filter((t) => {
    const matchesSearch =
      (t.name || "").toLowerCase().includes(teacherSearch.toLowerCase()) ||
      (t.email || "").toLowerCase().includes(teacherSearch.toLowerCase()) ||
      (t.phone || "").toLowerCase().includes(teacherSearch.toLowerCase()) ||
      (t.designation || "").toLowerCase().includes(teacherSearch.toLowerCase());
    const matchesStatus =
      teacherStatusFilter === "all" || (t.status || "active") === teacherStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredApplications = applications.filter((a) => {
    const matchesSearch =
      (a.name || "").toLowerCase().includes(appSearch.toLowerCase()) ||
      (a.email || "").toLowerCase().includes(appSearch.toLowerCase()) ||
      (a.phone || "").toLowerCase().includes(appSearch.toLowerCase()) ||
      (a.country || "").toLowerCase().includes(appSearch.toLowerCase()) ||
      (a.department || "").toLowerCase().includes(appSearch.toLowerCase());
    const matchesStatus = appStatusFilter === "all" || a.status === appStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const pendingAppsCount = applications.filter((a) => a.status === "pending" || !a.status).length;
  const pendingLeavesCount = leaves.filter((l) => l.status === "pending").length;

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
            <span className="text-[#0D47A1]">শিক্ষক ব্যবস্থাপনা</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0D47A1] flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-[#2196F3]" />
            <span>সমন্বিত শিক্ষক ব্যবস্থাপনা হাব</span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            শিক্ষক ডিরেক্টরি, চাকরির আবেদন ও সিভি পর্যালোচনা, দৈনিক ক্লাস হাজিরা এবং ছুটির আবেদন ব্যবস্থাপনা
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              fetchTeachers();
              fetchApplications();
              fetchAttendance();
              fetchLeaves();
              toast.info("ডাটা রিফ্রেশ করা হয়েছে।");
            }}
            className="btn-outline py-2 px-3 text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs"
            title="রিফ্রেশ করুন"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#2196F3]" />
            <span>রিফ্রেশ</span>
          </button>
        </div>
      </div>

      {/* Metric Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#90CAF9]/60 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-[#2196F3]" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-bold">মোট শিক্ষক</p>
            <h3 className="text-lg font-black text-[#0D47A1]">{teachers.length} জন</h3>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-amber-200 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Briefcase className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-bold">অপেক্ষমাণ চাকরির আবেদন</p>
            <h3 className="text-lg font-black text-amber-700">{pendingAppsCount}টি</h3>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-emerald-200 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CalendarCheck2 className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-bold">আজ উপস্থিত শিক্ষক</p>
            <h3 className="text-lg font-black text-emerald-700">
              {attendanceStats.totalDaysPresent || attendanceRecords.length} জন
            </h3>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-rose-200 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <CalendarX2 className="w-5 h-5 text-rose-600" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-bold">অপেক্ষমাণ ছুটির আবেদন</p>
            <h3 className="text-lg font-black text-rose-700">{pendingLeavesCount}টি</h3>
          </div>
        </div>
      </div>

      {/* Main Tab Navigation */}
      <div className="bg-white p-1.5 rounded-2xl border border-[#90CAF9]/50 shadow-2xs flex items-center gap-1 overflow-x-auto no-scrollbar">
        {[
          { id: "teachers", label: "সকল শিক্ষক ডিরেক্টরি", icon: Users, badge: teachers.length },
          {
            id: "applications",
            label: "চাকরির আবেদন ও সিভি",
            icon: Briefcase,
            badge: pendingAppsCount,
            badgeColor: "bg-amber-500 text-white",
          },
          { id: "attendance", label: "দৈনিক হাজিরা পর্যবেক্ষণ", icon: CalendarCheck2 },
          {
            id: "leaves",
            label: "ছুটির আবেদন ও নীতিমালা",
            icon: CalendarX2,
            badge: pendingLeavesCount,
            badgeColor: "bg-rose-500 text-white",
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                isActive
                  ? "bg-[#0D47A1] text-white shadow-xs"
                  : "text-slate-600 hover:text-[#0D47A1] hover:bg-[#E3F2FD]/60"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span
                  className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${
                    tab.badgeColor || (isActive ? "bg-white text-[#0D47A1]" : "bg-[#E3F2FD] text-[#0D47A1]")
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ================= TAB 1: সকল শিক্ষক ডিরেক্টরি ================= */}
      {activeTab === "teachers" && (
        <div className="bg-white rounded-2xl border border-[#90CAF9]/60 p-5 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                value={teacherSearch}
                onChange={(e) => setTeacherSearch(e.target.value)}
                placeholder="শিক্ষকের নাম, ইমেইল, পদবি বা ফোন দিয়ে খুঁজুন..."
                className="w-full pl-9 pr-3 py-2 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs focus:outline-hidden focus:border-[#2196F3]"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-bold shrink-0">ফিল্টার:</span>
              {["all", "active", "inactive"].map((st) => (
                <button
                  key={st}
                  onClick={() => setTeacherStatusFilter(st)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                    teacherStatusFilter === st
                      ? "bg-[#0D47A1] text-white"
                      : "bg-[#E3F2FD] text-[#0D47A1] hover:bg-[#90CAF9]/40"
                  }`}
                >
                  {st === "all" ? "সকল" : st === "active" ? "সক্রিয়" : "নিষ্ক্রিয়"}
                </button>
              ))}
            </div>
          </div>

          {loadingTeachers ? (
            <div className="py-12 text-center text-xs text-slate-500">
              <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
              <span>শিক্ষক তালিকা লোড হচ্ছে...</span>
            </div>
          ) : filteredTeachers.length > 0 ? (
            <div className="overflow-x-auto border border-[#90CAF9]/40 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#E3F2FD] text-[#0D47A1] font-bold border-b border-[#90CAF9]/40">
                  <tr>
                    <th className="p-3">শিক্ষক</th>
                    <th className="p-3">পদবি ও বিভাগ</th>
                    <th className="p-3">যোগাযোগ</th>
                    <th className="p-3">শিক্ষাগত যোগ্যতা</th>
                    <th className="p-3">স্ট্যাটাস</th>
                    <th className="p-3 text-right">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#90CAF9]/20">
                  {filteredTeachers.map((t) => {
                    const tId = t._id || t.id;
                    const isActive = (t.status || "active") === "active";
                    return (
                      <tr key={tId} className="hover:bg-[#F8FAFD] transition">
                        <td className="p-3">
                          <div className="flex items-center gap-2.5">
                            {t.image ? (
                              <img
                                src={t.image}
                                alt={t.name}
                                className="w-8 h-8 rounded-full object-cover border border-[#90CAF9]"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-[#E3F2FD] text-[#0D47A1] font-bold flex items-center justify-center border border-[#90CAF9]">
                                {t.name ? t.name.charAt(0).toUpperCase() : "T"}
                              </div>
                            )}
                            <div>
                              <p className="font-bold text-[#0D47A1]">{t.name}</p>
                              <p className="text-[10px] text-slate-400">{t.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          <span className="font-semibold text-[#0D47A1] block">
                            {t.designation || "প্রশিক্ষক ও শিক্ষক"}
                          </span>
                          <span className="text-[10px] text-[#2196F3] font-medium">
                            {t.department || "কুরআন শিক্ষা বিভাগ"}
                          </span>
                        </td>
                        <td className="p-3 text-slate-600">{t.phone || "তথ্য নেই"}</td>
                        <td className="p-3 text-slate-600 max-w-xs truncate">
                          {t.qualification || "সনদপ্রাপ্ত ক্বারী ও শিক্ষক"}
                        </td>
                        <td className="p-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isActive
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isActive ? "bg-emerald-500" : "bg-red-500"
                              }`}
                            />
                            <span>{isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}</span>
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleToggleTeacherStatus(tId, t.status || "active")}
                              disabled={togglingStatusId === tId}
                              className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                                isActive
                                  ? "text-amber-600 hover:bg-amber-50"
                                  : "text-emerald-600 hover:bg-emerald-50"
                              }`}
                              title={isActive ? "নিষ্ক্রিয় করুন" : "সক্রিয় করুন"}
                            >
                              {isActive ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                            </button>

                            <Link
                              href="/dashboard/messages"
                              className="p-1.5 text-[#0D47A1] hover:bg-[#E3F2FD] rounded-lg transition"
                              title="সরাসরি বার্তা পাঠান"
                            >
                              <MessageSquare className="w-3.5 h-3.5 text-[#2196F3]" />
                            </Link>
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
              কোনো শিক্ষক পাওয়া যায়নি।
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: চাকরির আবেদন ও সিভি পর্যালোচনা ================= */}
      {activeTab === "applications" && (
        <div className="bg-white rounded-2xl border border-[#90CAF9]/60 p-5 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                value={appSearch}
                onChange={(e) => setAppSearch(e.target.value)}
                placeholder="নাম, ইমেইল, পদবি, বিভাগ বা দেশ দিয়ে আবেদন খুঁজুন..."
                className="w-full pl-9 pr-3 py-2 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs focus:outline-hidden focus:border-[#2196F3]"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="text-xs text-slate-500 font-bold shrink-0">ফিল্টার:</span>
              {[
                { id: "all", label: "সকল" },
                { id: "pending", label: "অপেক্ষমাণ" },
                { id: "approved", label: "অনুমোদিত" },
                { id: "rejected", label: "বাতিলকৃত" },
              ].map((st) => (
                <button
                  key={st.id}
                  onClick={() => setAppStatusFilter(st.id)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer whitespace-nowrap ${
                    appStatusFilter === st.id
                      ? "bg-[#0D47A1] text-white"
                      : "bg-[#E3F2FD] text-[#0D47A1] hover:bg-[#90CAF9]/40"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {loadingApplications ? (
            <div className="py-12 text-center text-xs text-slate-500">
              <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
              <span>আবেদন তালিকা লোড হচ্ছে...</span>
            </div>
          ) : filteredApplications.length > 0 ? (
            <div className="overflow-x-auto border border-[#90CAF9]/40 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#E3F2FD] text-[#0D47A1] font-bold border-b border-[#90CAF9]/40">
                  <tr>
                    <th className="p-3">আবেদনকারী</th>
                    <th className="p-3">আবেদিত বিভাগ / পদবি</th>
                    <th className="p-3">সিভি (CV)</th>
                    <th className="p-3">দেশ ও ফোন</th>
                    <th className="p-3">তারিখ</th>
                    <th className="p-3">স্ট্যাটাস</th>
                    <th className="p-3 text-right">পদক্ষেপ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#90CAF9]/20">
                  {filteredApplications.map((app) => {
                    const appId = app._id || app.id;
                    const isPending = app.status === "pending" || !app.status;
                    const isApproved = app.status === "approved";
                    const isRejected = app.status === "rejected";

                    return (
                      <tr key={appId} className="hover:bg-[#F8FAFD] transition">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            {app.photoUrl ? (
                              <img
                                src={app.photoUrl}
                                alt={app.name}
                                className="w-7 h-7 rounded-full object-cover border border-[#90CAF9]"
                              />
                            ) : (
                              <div className="w-7 h-7 rounded-full bg-[#E3F2FD] text-[#0D47A1] font-bold text-[10px] flex items-center justify-center">
                                {app.name ? app.name.charAt(0).toUpperCase() : "U"}
                              </div>
                            )}
                            <div>
                              <p className="font-bold text-[#0D47A1]">{app.name}</p>
                              <p className="text-[10px] text-slate-400">{app.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          <span className="font-semibold text-slate-700 block">
                            {app.department || app.designation || "কুরআন শিক্ষা"}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            অভিজ্ঞতা: {app.experience || "১-৩ বছর"}
                          </span>
                        </td>
                        <td className="p-3">
                          {app.cvUrl ? (
                            <a
                              href={app.cvUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2196F3] hover:underline bg-[#E3F2FD] px-2 py-0.5 rounded-md border border-[#90CAF9]/50"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>সিভি দেখুন</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          ) : (
                            <span className="text-[10px] text-slate-400">সংযুক্ত নেই</span>
                          )}
                        </td>
                        <td className="p-3">
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-700">
                            <Globe2 className="w-3 h-3 text-[#2196F3]" />
                            <span>{app.country || "বাংলাদেশ"}</span>
                          </span>
                          <p className="text-[10px] text-slate-400">
                            {app.countryCode ? `${app.countryCode} ` : ""}
                            {app.phone}
                          </p>
                        </td>
                        <td className="p-3 text-slate-500 text-[11px]">
                          {app.createdAt
                            ? new Date(app.createdAt).toLocaleDateString("bn-BD")
                            : "তথ্য নেই"}
                        </td>
                        <td className="p-3">
                          {isPending && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                              <Clock className="w-3 h-3" />
                              <span>অপেক্ষমাণ</span>
                            </span>
                          )}
                          {isApproved && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                              <CheckCircle className="w-3 h-3" />
                              <span>অনুমোদিত</span>
                            </span>
                          )}
                          {isRejected && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800">
                              <XCircle className="w-3 h-3" />
                              <span>বাতিলকৃত</span>
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedApp(app)}
                              className="p-1.5 text-[#0D47A1] hover:bg-[#E3F2FD] rounded-lg transition cursor-pointer"
                              title="বিস্তারিত দেখুন"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {isPending && (
                              <>
                                <button
                                  onClick={() => handleApproveApp(appId)}
                                  disabled={processingAppId === appId}
                                  className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition cursor-pointer"
                                  title="অনুমোদন করুন"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setRejectingApp(app)}
                                  disabled={processingAppId === appId}
                                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                                  title="বাতিল করুন"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </>
                            )}

                            <button
                              onClick={() => handleDeleteApp(appId)}
                              disabled={processingAppId === appId}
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
              কোনো চাকরির আবেদন পাওয়া যায়নি।
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 3: শিক্ষকদের দৈনিক হাজিরা পর্যবেক্ষণ ================= */}
      {activeTab === "attendance" && (
        <div className="bg-white rounded-2xl border border-[#90CAF9]/60 p-5 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#0D47A1] flex items-center gap-2">
                <CalendarCheck2 className="w-4 h-4 text-emerald-600" />
                <span>শিক্ষক দৈনিক চেক-ইন ও পরিচালিত ক্লাস পর্যবেক্ষণ</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                শিক্ষকদের আগমন সময় ও মোট ক্লাসের সারসংক্ষেপ
              </p>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="date"
                value={attendanceDateFilter}
                onChange={(e) => {
                  setAttendanceDateFilter(e.target.value);
                  fetchAttendance(e.target.value);
                }}
                className="p-2 border border-[#90CAF9]/60 rounded-xl text-xs bg-[#E3F2FD]/20 font-bold text-[#0D47A1] cursor-pointer"
              />
              <button
                onClick={() => fetchAttendance(attendanceDateFilter)}
                className="btn-outline py-2 px-3 text-xs"
              >
                খুঁজুন
              </button>
            </div>
          </div>

          {loadingAttendance ? (
            <div className="py-12 text-center text-xs text-slate-500">
              <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
              <span>হাজিরা তথ্য লোড হচ্ছে...</span>
            </div>
          ) : attendanceRecords.length > 0 ? (
            <div className="overflow-x-auto border border-[#90CAF9]/40 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#E3F2FD] text-[#0D47A1] font-bold border-b border-[#90CAF9]/40">
                  <tr>
                    <th className="p-3">শিক্ষক</th>
                    <th className="p-3">তারিখ</th>
                    <th className="p-3">চেক-ইন সময়</th>
                    <th className="p-3">পরিচালিত ক্লাস</th>
                    <th className="p-3">স্ট্যাটাস</th>
                    <th className="p-3">ক্লাস নোট</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#90CAF9]/20">
                  {attendanceRecords.map((att, idx) => (
                    <tr key={att._id || att.id || idx} className="hover:bg-[#F8FAFD]">
                      <td className="p-3 font-bold text-[#0D47A1]">
                        {att.teacherName || "শিক্ষক"}
                      </td>
                      <td className="p-3 text-slate-600 text-[11px]">{att.date}</td>
                      <td className="p-3 text-slate-600 font-mono text-[11px]">
                        {att.checkInTime || "০৯:০০ AM"}
                      </td>
                      <td className="p-3 font-bold text-emerald-700">
                        {att.totalClasses || (Array.isArray(att.classesConducted) ? att.classesConducted.length : 1)} টি
                      </td>
                      <td className="p-3">
                        <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full text-[10px] font-bold">
                          {att.status === "present" ? "উপস্থিত" : "লেট"}
                        </span>
                      </td>
                      <td className="p-3 text-slate-500 text-[11px]">
                        {att.note || "নিয়মিত ১-টু-১ ক্লাস সম্পন্ন"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-500">
              নির্বাচিত তারিখে কোনো শিক্ষকের হাজিরা লগ পাওয়া যায়নি।
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 4: ছুটির আবেদন ও নীতিমালা ================= */}
      {activeTab === "leaves" && (
        <div className="bg-white rounded-2xl border border-[#90CAF9]/60 p-5 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#0D47A1] flex items-center gap-2">
                <CalendarX2 className="w-4 h-4 text-rose-600" />
                <span>শিক্ষক ছুটির আবেদন পর্যালোচনা ও নীতি নির্ধারণ</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                প্রতিষ্ঠানের ৭ দিনের পূর্ব বিজ্ঞপ্তি নীতি অনুযায়ী সাধারণ ও জরুরি ছুটি বিবেচনা করুন
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-bold shrink-0">ফিল্টার:</span>
              {["all", "pending", "approved", "rejected"].map((st) => (
                <button
                  key={st}
                  onClick={() => {
                    setLeaveStatusFilter(st);
                    fetchLeaves(st);
                  }}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                    leaveStatusFilter === st
                      ? "bg-[#0D47A1] text-white"
                      : "bg-[#E3F2FD] text-[#0D47A1] hover:bg-[#90CAF9]/40"
                  }`}
                >
                  {st === "all" ? "সকল" : st === "pending" ? "অপেক্ষমাণ" : st === "approved" ? "অনুমোদিত" : "বাতিলকৃত"}
                </button>
              ))}
            </div>
          </div>

          {loadingLeaves ? (
            <div className="py-12 text-center text-xs text-slate-500">
              <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
              <span>ছুটির আবেদন লোড হচ্ছে...</span>
            </div>
          ) : leaves.length > 0 ? (
            <div className="overflow-x-auto border border-[#90CAF9]/40 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#E3F2FD] text-[#0D47A1] font-bold border-b border-[#90CAF9]/40">
                  <tr>
                    <th className="p-3">শিক্ষক</th>
                    <th className="p-3">ছুটির ধরন</th>
                    <th className="p-3">সময়কাল (তারিখ)</th>
                    <th className="p-3">দিন</th>
                    <th className="p-3">নীতিমালা</th>
                    <th className="p-3">স্ট্যাটাস</th>
                    <th className="p-3 text-right">পদক্ষেপ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#90CAF9]/20">
                  {leaves.map((l) => {
                    const lId = l._id || l.id;
                    const isPending = l.status === "pending";
                    return (
                      <tr key={lId} className="hover:bg-[#F8FAFD]">
                        <td className="p-3">
                          <p className="font-bold text-[#0D47A1]">{l.teacherName || "শিক্ষক"}</p>
                          <p className="text-[10px] text-slate-400">{l.teacherEmail}</p>
                        </td>
                        <td className="p-3">
                          <span className="font-semibold text-slate-700">
                            {l.leaveType === "emergency"
                              ? "জরুরি ছুটি"
                              : l.leaveType === "sick"
                              ? "অসুস্থতাজনিত"
                              : "নৈমিত্তিক ছুটি"}
                          </span>
                        </td>
                        <td className="p-3 text-slate-600 text-[11px]">
                          {l.startDate} হতে {l.endDate}
                        </td>
                        <td className="p-3 font-bold text-[#0D47A1]">{l.totalDays || 1} দিন</td>
                        <td className="p-3">
                          {l.isEmergency ? (
                            <span className="bg-rose-100 text-rose-800 text-[9px] font-black px-2 py-0.5 rounded-full">
                              জরুরি ছুটি
                            </span>
                          ) : l.appliedDaysInAdvance >= 7 ? (
                            <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-2 py-0.5 rounded-full">
                              ৭ দিনের পূর্বে বিজ্ঞাপিত
                            </span>
                          ) : (
                            <span className="bg-amber-100 text-amber-800 text-[9px] font-bold px-2 py-0.5 rounded-full">
                              স্বল্প নোটিশ
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              l.status === "approved"
                                ? "bg-emerald-100 text-emerald-800"
                                : l.status === "rejected"
                                ? "bg-red-100 text-red-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {l.status === "approved"
                              ? "অনুমোদিত"
                              : l.status === "rejected"
                              ? "বাতিলকৃত"
                              : "অপেক্ষমাণ"}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          {isPending && (
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleUpdateLeaveStatus(lId, "approved")}
                                disabled={processingLeaveId === lId}
                                className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                                title="ছুটি অনুমোদন করুন"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setReviewingLeave(l);
                                }}
                                disabled={processingLeaveId === lId}
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition"
                                title="ছুটি বাতিল করুন"
                              >
                                <X className="w-4 h-4" />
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
          ) : (
            <div className="py-12 text-center text-xs text-slate-500">
              কোনো ছুটির আবেদন পাওয়া যায়নি।
            </div>
          )}
        </div>
      )}

      {/* MODAL: Application Review Details */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-[#90CAF9]/60 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-[#0D47A1] flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#2196F3]" />
                <span>শিক্ষক চাকরির আবেদন পর্যালোচনা</span>
              </h3>
              <button
                onClick={() => setSelectedApp(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-[#F8FAFD] p-2.5 rounded-xl border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold">নাম</p>
                <p className="font-bold text-[#0D47A1]">{selectedApp.name}</p>
              </div>
              <div className="bg-[#F8FAFD] p-2.5 rounded-xl border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold">ইমেইল</p>
                <p className="font-bold text-[#0D47A1]">{selectedApp.email}</p>
              </div>
              <div className="bg-[#F8FAFD] p-2.5 rounded-xl border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold">ফোন ও দেশ</p>
                <p className="font-bold text-[#0D47A1]">
                  {selectedApp.countryCode ? `${selectedApp.countryCode} ` : ""}
                  {selectedApp.phone} ({selectedApp.country || "বাংলাদেশ"})
                </p>
              </div>
              <div className="bg-[#F8FAFD] p-2.5 rounded-xl border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold">আবেদিত বিভাগ / পদবি</p>
                <p className="font-bold text-[#0D47A1]">{selectedApp.department || "কুরআন শিক্ষা"}</p>
              </div>
              <div className="bg-[#F8FAFD] p-2.5 rounded-xl border border-slate-100 col-span-2">
                <p className="text-[10px] text-slate-400 font-bold">শিক্ষাগত যোগ্যতা ও সনদ</p>
                <p className="text-slate-700 leading-relaxed mt-0.5">
                  {selectedApp.qualification || "সনদপ্রাপ্ত ক্বারী ও ইসলামিক শিক্ষক"}
                </p>
              </div>
              {selectedApp.cvUrl && (
                <div className="bg-[#E3F2FD]/50 p-2.5 rounded-xl border border-[#90CAF9]/60 col-span-2 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-[#0D47A1] font-bold">সংযুক্ত সিভি / রেজুমে (CV):</p>
                    <p className="text-xs text-slate-600 font-medium">পিডিএফ / ডকুমেন্ট ফাইল</p>
                  </div>
                  <a
                    href={selectedApp.cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary py-1.5 px-3 text-xs flex items-center gap-1 shadow-2xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>সিভি ডাউনলোড / দেখুন</span>
                  </a>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedApp(null)}
                className="btn-outline py-1.5 px-4 text-xs"
              >
                বন্ধ করুন
              </button>
              {selectedApp.status === "pending" && (
                <button
                  onClick={() => handleApproveApp(selectedApp._id || selectedApp.id)}
                  className="btn-primary py-1.5 px-4 text-xs"
                >
                  অনুমোদন করুন
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Reject Application */}
      {rejectingApp && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl border border-red-200 space-y-3">
            <h3 className="font-bold text-sm text-red-600">শিক্ষক আবেদন বাতিলের কারণ</h3>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full p-2.5 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-red-500"
              placeholder="আবেদনকারীকে বাতিলের কারণ জানান..."
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setRejectingApp(null)}
                className="btn-outline py-1.5 px-3 text-xs"
              >
                বাতিল
              </button>
              <button
                onClick={submitRejectApp}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-1.5 px-4 rounded-xl text-xs transition"
              >
                বাতিল নিশ্চিত করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Reject Leave */}
      {reviewingLeave && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl border border-rose-200 space-y-3">
            <h3 className="font-bold text-sm text-rose-600">ছুটি বাতিলের কারণ / মন্তব্য</h3>
            <textarea
              rows={3}
              value={leaveRemarks}
              onChange={(e) => setLeaveRemarks(e.target.value)}
              className="w-full p-2.5 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-rose-500"
              placeholder="শিক্ষককে ছুটি বাতিলের কারণ লিখুন..."
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setReviewingLeave(null)}
                className="btn-outline py-1.5 px-3 text-xs"
              >
                বাতিল
              </button>
              <button
                onClick={() =>
                  handleUpdateLeaveStatus(
                    reviewingLeave._id || reviewingLeave.id,
                    "rejected",
                    leaveRemarks
                  )
                }
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-1.5 px-4 rounded-xl text-xs transition"
              >
                বাতিল নিশ্চিত করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TeachersManagementPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-xs text-slate-500 font-bornomala">
          <RefreshCw className="w-6 h-6 text-[#2196F3] animate-spin mx-auto mb-2" />
          <span>শিক্ষক ব্যবস্থাপনা হাব লোড হচ্ছে...</span>
        </div>
      }
    >
      <TeachersManagementContent />
    </Suspense>
  );
}
