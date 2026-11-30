"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  GraduationCap,
  Users,
  BookOpen,
  CalendarCheck2,
  FileText,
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
  ShieldCheck,
  ChevronRight,
  UserCheck,
  UserX,
  Calendar,
  Sparkles,
  Award,
  Layers,
  ArrowUpRight,
} from "lucide-react";
import { toast } from "react-toastify";
import { siteConfig } from "@/config/siteConfig";
import { getCurrentUser } from "@/lib/store";

function StudentsManagementContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "students";
  const [activeTab, setActiveTab] = useState(initialTab);

  // Sync tab if URL param changes
  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam) setActiveTab(tabParam);
  }, [searchParams]);

  // Tab 1: Students Directory State
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [studentSearch, setStudentSearch] = useState("");
  const [studentStatusFilter, setStudentStatusFilter] = useState("all");
  const [togglingStatusId, setTogglingStatusId] = useState(null);

  // Tab 2: Admissions / Enrollments State
  const [enrollments, setEnrollments] = useState([]);
  const [loadingEnrollments, setLoadingEnrollments] = useState(false);
  const [enrollmentSearch, setEnrollmentSearch] = useState("");
  const [enrollmentStatusFilter, setEnrollmentStatusFilter] = useState("all");
  const [selectedEnrollment, setSelectedEnrollment] = useState(null);
  const [rejectingItem, setRejectingItem] = useState(null);
  const [rejectFeedback, setRejectFeedback] = useState("");
  const [processingEnrollId, setProcessingEnrollId] = useState(null);

  // Tab 4: Attendance State
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loadingAttendance, setLoadingAttendance] = useState(false);

  // Tab 5: Monthly Reports State
  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);

  // 1. Fetch Students
  const fetchStudents = async () => {
    setLoadingStudents(true);
    try {
      const res = await fetch("/api/users/users?role=student");
      if (res.ok) {
        const data = await res.json().catch(() => []);
        setStudents(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Failed to fetch students:", err);
      toast.error("শিক্ষার্থী তালিকা লোড করতে সমস্যা হয়েছে।");
    } finally {
      setLoadingStudents(false);
    }
  };

  // 2. Fetch Enrollments
  const fetchEnrollments = async () => {
    setLoadingEnrollments(true);
    try {
      const user = getCurrentUser();
      const res = await fetch("/api/course-enrollments", {
        headers: {
          "x-user-id": user?.id || "",
          "x-user-role": user?.role || "admin",
          "x-user-email": user?.email || "",
        },
      });
      const data = await res.json().catch(() => ({}));
      if (data.success && Array.isArray(data.enrollments)) {
        setEnrollments(data.enrollments);
      }
    } catch (err) {
      console.error("Failed to fetch enrollments:", err);
      toast.error("ভর্তি আবেদন তালিকা লোড করা যায়নি।");
    } finally {
      setLoadingEnrollments(false);
    }
  };

  // 3. Fetch Attendance
  const fetchAttendance = async () => {
    setLoadingAttendance(true);
    try {
      const res = await fetch("/api/attendance");
      if (res.ok) {
        const data = await res.json().catch(() => []);
        setAttendanceRecords(Array.isArray(data) ? data : data.records || []);
      }
    } catch (err) {
      console.error("Failed to fetch attendance:", err);
    } finally {
      setLoadingAttendance(false);
    }
  };

  // 4. Fetch Monthly Reports
  const fetchReports = async () => {
    setLoadingReports(true);
    try {
      const res = await fetch("/api/monthly-reports");
      if (res.ok) {
        const data = await res.json().catch(() => []);
        setReports(Array.isArray(data) ? data : data.reports || []);
      }
    } catch (err) {
      console.error("Failed to fetch monthly reports:", err);
    } finally {
      setLoadingReports(false);
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchEnrollments();
    fetchAttendance();
    fetchReports();
  }, []);

  // Student Status Toggle Handler
  const handleToggleStudentStatus = async (studentId, currentStatus) => {
    const nextStatus = currentStatus === "active" ? "inactive" : "active";
    setTogglingStatusId(studentId);
    try {
      const res = await fetch(`/api/users/users/${studentId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(`শিক্ষার্থীর অ্যাকাউন্ট স্ট্যাটাস সফলভাবে ${nextStatus === "active" ? "সক্রিয়" : "নিষ্ক্রিয়"} করা হয়েছে।`);
        setStudents((prev) =>
          prev.map((s) => (s._id === studentId || s.id === studentId ? { ...s, status: nextStatus } : s))
        );
      } else {
        toast.error(data.message || "স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে।");
      }
    } catch (err) {
      console.error("Toggle student status error:", err);
      toast.error("সার্ভার সংযোগে ত্রুটি।");
    } finally {
      setTogglingStatusId(null);
    }
  };

  // Enrollment Actions
  const handleApproveEnrollment = async (enrollId) => {
    setProcessingEnrollId(enrollId);
    try {
      const res = await fetch(`/api/course-enrollments/${enrollId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "approve" }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(`ভর্তি আবেদন অনুমোদিত! শিক্ষার্থী আইডি: ${data.studentId}`);
        setEnrollments((prev) =>
          prev.map((e) =>
            e._id === enrollId || e.id === enrollId
              ? { ...e, status: "approved", studentId: data.studentId }
              : e
          )
        );
        if (selectedEnrollment && (selectedEnrollment._id === enrollId || selectedEnrollment.id === enrollId)) {
          setSelectedEnrollment((prev) => ({
            ...prev,
            status: "approved",
            studentId: data.studentId,
          }));
        }
      } else {
        toast.error(data.message || "অনুমোদনে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error("Approve error:", err);
      toast.error("সার্ভার ত্রুটি।");
    } finally {
      setProcessingEnrollId(null);
    }
  };

  const openRejectModal = (enrollment) => {
    setRejectingItem(enrollment);
    setRejectFeedback(
      "আবেদন পর্যালোচনায় তথ্যের ঘাটতি থাকায় এই মুহূর্তে আবেদনটি গ্রহণ করা সম্ভব হয়নি। অনুগ্রহ করে বিস্তারিত তথ্যসহ পুনরায় আবেদন করুন।"
    );
  };

  const submitRejectEnrollment = async () => {
    if (!rejectingItem) return;
    const enrollId = rejectingItem._id || rejectingItem.id;
    setProcessingEnrollId(enrollId);
    try {
      const res = await fetch(`/api/course-enrollments/${enrollId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reject",
          adminFeedback: rejectFeedback.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.info("ভর্তি আবেদন বাতিল করা হয়েছে এবং শিক্ষার্থীকে কারণ জানানো হয়েছে।");
        setEnrollments((prev) =>
          prev.map((e) =>
            e._id === enrollId || e.id === enrollId
              ? { ...e, status: "rejected", adminFeedback: rejectFeedback.trim() }
              : e
          )
        );
        if (selectedEnrollment && (selectedEnrollment._id === enrollId || selectedEnrollment.id === enrollId)) {
          setSelectedEnrollment((prev) => ({
            ...prev,
            status: "rejected",
            adminFeedback: rejectFeedback.trim(),
          }));
        }
        setRejectingItem(null);
        setRejectFeedback("");
      } else {
        toast.error(data.message || "বাতিল করতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error("Reject error:", err);
      toast.error("সার্ভার ত্রুটি।");
    } finally {
      setProcessingEnrollId(null);
    }
  };

  const handleDeleteEnrollment = async (enrollId) => {
    if (!confirm("আপনি কি নিশ্চিতভাবে এই ভর্তি আবেদনটি মুছে ফেলতে চান?")) return;
    setProcessingEnrollId(enrollId);
    try {
      const res = await fetch(`/api/course-enrollments/${enrollId}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success("আবেদন সফলভাবে মুছে ফেলা হয়েছে।");
        setEnrollments((prev) => prev.filter((e) => e._id !== enrollId && e.id !== enrollId));
        if (selectedEnrollment && (selectedEnrollment._id === enrollId || selectedEnrollment.id === enrollId)) {
          setSelectedEnrollment(null);
        }
      } else {
        toast.error(data.message || "মুছতে সমস্যা হয়েছে।");
      }
    } catch (err) {
      console.error("Delete enrollment error:", err);
      toast.error("সার্ভার ত্রুটি।");
    } finally {
      setProcessingEnrollId(null);
    }
  };

  // Filtered Students
  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      (s.name || "").toLowerCase().includes(studentSearch.toLowerCase()) ||
      (s.email || "").toLowerCase().includes(studentSearch.toLowerCase()) ||
      (s.phone || "").toLowerCase().includes(studentSearch.toLowerCase()) ||
      (s.studentId || "").toLowerCase().includes(studentSearch.toLowerCase()) ||
      (s.country || "").toLowerCase().includes(studentSearch.toLowerCase());
    const matchesStatus =
      studentStatusFilter === "all" || (s.status || "active") === studentStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Filtered Enrollments
  const filteredEnrollments = enrollments.filter((e) => {
    const matchesSearch =
      (e.userName || "").toLowerCase().includes(enrollmentSearch.toLowerCase()) ||
      (e.userEmail || "").toLowerCase().includes(enrollmentSearch.toLowerCase()) ||
      (e.courseTitle || "").toLowerCase().includes(enrollmentSearch.toLowerCase()) ||
      (e.studentId || "").toLowerCase().includes(enrollmentSearch.toLowerCase()) ||
      (e.country || "").toLowerCase().includes(enrollmentSearch.toLowerCase());
    const matchesStatus =
      enrollmentStatusFilter === "all" || (e.status || "pending") === enrollmentStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Stats Counters
  const pendingEnrollmentsCount = enrollments.filter((e) => e.status === "pending").length;
  const activeStudentsCount = students.filter((s) => (s.status || "active") === "active").length;

  return (
    <div className="space-y-6 font-bornomala pb-10">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#90CAF9]/60 shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 mb-1">
            <Link href="/dashboard/admin" className="text-[#2196F3] hover:underline">
              অ্যাডমিন ড্যাশবোর্ড
            </Link>
            <span>/</span>
            <span className="text-[#0D47A1]">শিক্ষার্থী ব্যবস্থাপনা</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0D47A1] flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-[#2196F3]" />
            <span>সমন্বিত শিক্ষার্থী ব্যবস্থাপনা হাব</span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            সকল শিক্ষার্থী ডিরেক্টরি, নতুন ভর্তি আবেদন (0401+ আইডি), ব্যাচ বণ্টন, হাজিরা ও অগ্রগতি পর্যবেক্ষণ
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              fetchStudents();
              fetchEnrollments();
              fetchAttendance();
              fetchReports();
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

      {/* Quick Overview Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#90CAF9]/60 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-[#2196F3]" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-bold">মোট শিক্ষার্থী</p>
            <h3 className="text-lg font-black text-[#0D47A1]">{students.length} জন</h3>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-emerald-200 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-bold">সক্রিয় শিক্ষার্থী</p>
            <h3 className="text-lg font-black text-emerald-700">{activeStudentsCount} জন</h3>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-amber-200 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-bold">অপেক্ষমাণ ভর্তি আবেদন</p>
            <h3 className="text-lg font-black text-amber-700">{pendingEnrollmentsCount}টি</h3>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#90CAF9]/60 shadow-2xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E3F2FD] text-[#0D47A1] flex items-center justify-center shrink-0">
            <Award className="w-5 h-5 text-[#2196F3]" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 font-bold">মাসিক অগ্রগতি রিপোর্ট</p>
            <h3 className="text-lg font-black text-[#0D47A1]">{reports.length}টি</h3>
          </div>
        </div>
      </div>

      {/* Main Tab Navigation */}
      <div className="bg-white p-1.5 rounded-2xl border border-[#90CAF9]/50 shadow-2xs flex items-center gap-1 overflow-x-auto no-scrollbar">
        {[
          { id: "students", label: "সকল শিক্ষার্থী", icon: Users, badge: students.length },
          {
            id: "admissions",
            label: "নতুন ভর্তি আবেদনসমূহ",
            icon: BookOpen,
            badge: pendingEnrollmentsCount,
            badgeColor: "bg-amber-500 text-white",
          },
          { id: "batches", label: "ব্যাচ ও শ্রেণি বণ্টন", icon: Layers },
          { id: "attendance", label: "শিক্ষার্থীদের হাজিরা", icon: CalendarCheck2 },
          { id: "reports", label: "ফলাফল ও মাসিক রিপোর্ট", icon: FileText, badge: reports.length },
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

      {/* ================= TAB 1: সকল শিক্ষার্থী (Student Directory) ================= */}
      {activeTab === "students" && (
        <div className="bg-white rounded-2xl border border-[#90CAF9]/60 p-5 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="শিক্ষার্থীর নাম, ইমেইল, আইডি বা দেশ দিয়ে খুঁজুন..."
                className="w-full pl-9 pr-3 py-2 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs focus:outline-hidden focus:border-[#2196F3]"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-bold shrink-0">ফিল্টার:</span>
              {["all", "active", "inactive"].map((st) => (
                <button
                  key={st}
                  onClick={() => setStudentStatusFilter(st)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                    studentStatusFilter === st
                      ? "bg-[#0D47A1] text-white"
                      : "bg-[#E3F2FD] text-[#0D47A1] hover:bg-[#90CAF9]/40"
                  }`}
                >
                  {st === "all" ? "সকল" : st === "active" ? "সক্রিয়" : "নিষ্ক্রিয়"}
                </button>
              ))}
            </div>
          </div>

          {loadingStudents ? (
            <div className="py-12 text-center text-xs text-slate-500">
              <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
              <span>শিক্ষার্থী তালিকা লোড হচ্ছে...</span>
            </div>
          ) : filteredStudents.length > 0 ? (
            <div className="overflow-x-auto border border-[#90CAF9]/40 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#E3F2FD] text-[#0D47A1] font-bold border-b border-[#90CAF9]/40">
                  <tr>
                    <th className="p-3">শিক্ষার্থী</th>
                    <th className="p-3">আইডি / তথ্য</th>
                    <th className="p-3">যোগাযোগ</th>
                    <th className="p-3">দেশ</th>
                    <th className="p-3">স্ট্যাটাস</th>
                    <th className="p-3 text-right">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#90CAF9]/20">
                  {filteredStudents.map((st) => {
                    const stId = st._id || st.id;
                    const isActive = (st.status || "active") === "active";
                    return (
                      <tr key={stId} className="hover:bg-[#F8FAFD] transition">
                        <td className="p-3">
                          <div className="flex items-center gap-2.5">
                            {st.image ? (
                              <img
                                src={st.image}
                                alt={st.name}
                                className="w-8 h-8 rounded-full object-cover border border-[#90CAF9]"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-[#E3F2FD] text-[#0D47A1] font-bold flex items-center justify-center border border-[#90CAF9]">
                                {st.name ? st.name.charAt(0).toUpperCase() : "S"}
                              </div>
                            )}
                            <div>
                              <p className="font-bold text-[#0D47A1]">{st.name}</p>
                              <p className="text-[10px] text-slate-400">{st.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          <span className="font-mono font-bold text-[#0D47A1] bg-[#E3F2FD] px-2 py-0.5 rounded-md border border-[#90CAF9]/40">
                            {st.studentId || "0400+"}
                          </span>
                        </td>
                        <td className="p-3 text-slate-600">
                          {st.phone || "তথ্য নেই"}
                        </td>
                        <td className="p-3">
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-600">
                            <Globe2 className="w-3 h-3 text-[#2196F3]" />
                            <span>{st.country || "বাংলাদেশ"}</span>
                          </span>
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
                              onClick={() => handleToggleStudentStatus(stId, st.status || "active")}
                              disabled={togglingStatusId === stId}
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
              কোনো শিক্ষার্থী পাওয়া যায়নি।
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: নতুন ভর্তি আবেদনসমূহ (Admissions) ================= */}
      {activeTab === "admissions" && (
        <div className="bg-white rounded-2xl border border-[#90CAF9]/60 p-5 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                value={enrollmentSearch}
                onChange={(e) => setEnrollmentSearch(e.target.value)}
                placeholder="নাম, ইমেইল, কোর্স, ট্রানজেকশন আইডি দিয়ে খুঁজুন..."
                className="w-full pl-9 pr-3 py-2 border border-[#90CAF9]/60 rounded-xl bg-[#E3F2FD]/20 text-xs focus:outline-hidden focus:border-[#2196F3]"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="text-xs text-slate-500 font-bold shrink-0">স্ট্যাটাস:</span>
              {[
                { id: "all", label: "সকল" },
                { id: "pending", label: "অপেক্ষমাণ" },
                { id: "approved", label: "অনুমোদিত" },
                { id: "rejected", label: "বাতিলকৃত" },
              ].map((st) => (
                <button
                  key={st.id}
                  onClick={() => setEnrollmentStatusFilter(st.id)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer whitespace-nowrap ${
                    enrollmentStatusFilter === st.id
                      ? "bg-[#0D47A1] text-white"
                      : "bg-[#E3F2FD] text-[#0D47A1] hover:bg-[#90CAF9]/40"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {loadingEnrollments ? (
            <div className="py-12 text-center text-xs text-slate-500">
              <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
              <span>ভর্তি আবেদন তালিকা লোড হচ্ছে...</span>
            </div>
          ) : filteredEnrollments.length > 0 ? (
            <div className="overflow-x-auto border border-[#90CAF9]/40 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#E3F2FD] text-[#0D47A1] font-bold border-b border-[#90CAF9]/40">
                  <tr>
                    <th className="p-3">আবেদনকারী</th>
                    <th className="p-3">কোর্স</th>
                    <th className="p-3">আইডি / দেশ</th>
                    <th className="p-3">তারিখ</th>
                    <th className="p-3">স্ট্যাটাস</th>
                    <th className="p-3 text-right">পদক্ষেপ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#90CAF9]/20">
                  {filteredEnrollments.map((item) => {
                    const eId = item._id || item.id;
                    const isPending = item.status === "pending" || !item.status;
                    const isApproved = item.status === "approved";
                    const isRejected = item.status === "rejected";

                    return (
                      <tr key={eId} className="hover:bg-[#F8FAFD] transition">
                        <td className="p-3">
                          <p className="font-bold text-[#0D47A1]">{item.userName || "নাম প্রকাশহীন"}</p>
                          <p className="text-[10px] text-slate-500">{item.userEmail}</p>
                          <p className="text-[10px] text-slate-400">{item.phone}</p>
                        </td>
                        <td className="p-3">
                          <span className="font-semibold text-slate-700 block max-w-xs truncate">
                            {item.courseTitle || item.courseSlug}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            ফি: {item.fee || "$63/USD"}
                          </span>
                        </td>
                        <td className="p-3">
                          {item.studentId ? (
                            <span className="font-mono font-bold text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                              {item.studentId}
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-400">নির্ধারিত হয়নি</span>
                          )}
                          <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                            <Globe2 className="w-3 h-3 text-[#2196F3]" />
                            <span>{item.country || "বাংলাদেশ"}</span>
                          </div>
                        </td>
                        <td className="p-3 text-slate-500 text-[11px]">
                          {item.appliedAt
                            ? new Date(item.appliedAt).toLocaleDateString("bn-BD")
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
                              onClick={() => setSelectedEnrollment(item)}
                              className="p-1.5 text-[#0D47A1] hover:bg-[#E3F2FD] rounded-lg transition cursor-pointer"
                              title="বিস্তারিত দেখুন"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {isPending && (
                              <>
                                <button
                                  onClick={() => handleApproveEnrollment(eId)}
                                  disabled={processingEnrollId === eId}
                                  className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition cursor-pointer"
                                  title="অনুমোদন করুন (আইডি বরাদ্দ)"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => openRejectModal(item)}
                                  disabled={processingEnrollId === eId}
                                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                                  title="বাতিল করুন"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </>
                            )}

                            <button
                              onClick={() => handleDeleteEnrollment(eId)}
                              disabled={processingEnrollId === eId}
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
              কোনো ভর্তি আবেদন পাওয়া যায়নি।
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 3: ব্যাচ ও শ্রেণি বণ্টন (Batches) ================= */}
      {activeTab === "batches" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {siteConfig.courses.map((course) => (
              <div
                key={course.id}
                className="bg-white rounded-2xl border border-[#90CAF9]/60 p-5 shadow-2xs space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-[#0D47A1] bg-[#E3F2FD] px-2 py-0.5 rounded-full border border-[#90CAF9]/50">
                      {course.department}
                    </span>
                    <h3 className="font-bold text-[#0D47A1] text-sm mt-1.5">{course.titleBn}</h3>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#2196F3] bg-[#E3F2FD] px-2 py-1 rounded-lg">
                    {course.level}
                  </span>
                </div>

                <div className="space-y-2 text-xs text-slate-600 border-t border-b border-slate-100 py-3">
                  <div className="flex justify-between">
                    <span className="text-slate-400">প্রশিক্ষক:</span>
                    <span className="font-bold text-slate-800">{course.instructor}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">ক্লাস মাধ্যম:</span>
                    <span className="font-bold text-[#0D47A1]">{course.classPlatform}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">সময়সূচি:</span>
                    <span>{course.schedule}</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-[#0D47A1]">উপলব্ধ বিশেষ ব্যাচসমূহ:</p>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-[10px] bg-[#E3F2FD] text-[#0D47A1] px-2 py-0.5 rounded-md font-bold">
                      ১-অন-১ মাশক সেশন
                    </span>
                    <span className="text-[10px] bg-pink-50 text-pink-700 px-2 py-0.5 rounded-md font-bold">
                      স্বতন্ত্র মহিলা ব্যাচ
                    </span>
                    <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md font-bold">
                      শিশু হিফজ ব্যাচ
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= TAB 4: শিক্ষার্থীদের হাজিরা পর্যবেক্ষণ (Attendance) ================= */}
      {activeTab === "attendance" && (
        <div className="bg-white rounded-2xl border border-[#90CAF9]/60 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0D47A1] flex items-center gap-2">
              <CalendarCheck2 className="w-4 h-4 text-[#2196F3]" />
              <span>সাম্প্রতিক ক্লাসে শিক্ষার্থীদের উপস্থিতি রেকর্ড</span>
            </h3>
            <span className="text-xs text-slate-500 font-bold">
              মোট রেকর্ড: {attendanceRecords.length}টি
            </span>
          </div>

          {loadingAttendance ? (
            <div className="py-12 text-center text-xs text-slate-500">
              <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
              <span>হাজিরা ডাটা লোড হচ্ছে...</span>
            </div>
          ) : attendanceRecords.length > 0 ? (
            <div className="overflow-x-auto border border-[#90CAF9]/40 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#E3F2FD] text-[#0D47A1] font-bold border-b border-[#90CAF9]/40">
                  <tr>
                    <th className="p-3">শিক্ষার্থী</th>
                    <th className="p-3">কোর্স / ক্লাস</th>
                    <th className="p-3">তারিখ</th>
                    <th className="p-3">স্ট্যাটাস</th>
                    <th className="p-3">শিক্ষকের মন্তব্য</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#90CAF9]/20">
                  {attendanceRecords.slice(0, 15).map((att, idx) => (
                    <tr key={att._id || att.id || idx} className="hover:bg-[#F8FAFD]">
                      <td className="p-3 font-bold text-[#0D47A1]">
                        {att.studentName || att.userName || "শিক্ষার্থী"}
                      </td>
                      <td className="p-3 text-slate-600">
                        {att.courseTitle || att.courseName || "কুরআন ক্লাস"}
                      </td>
                      <td className="p-3 text-slate-500 text-[11px]">
                        {att.date ? new Date(att.date).toLocaleDateString("bn-BD") : "আজ"}
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            att.status === "present" || !att.status
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {att.status === "present" || !att.status ? "উপস্থিত" : "অনুপস্থিত"}
                        </span>
                      </td>
                      <td className="p-3 text-slate-500 text-[11px]">
                        {att.remarks || att.note || "নিয়মিত উপস্থিতি"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-500">
              বর্তমানে কোনো হাজিরা রেকর্ড সংরক্ষিত নেই। শিক্ষকরা ক্লাস নেওয়ার সময় হাজিরা গ্রহণ করলে এখানে দৃশ্যমান হবে।
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 5: ফলাফল ও মাসিক অগ্রগতি রিপোর্ট (Monthly Reports) ================= */}
      {activeTab === "reports" && (
        <div className="bg-white rounded-2xl border border-[#90CAF9]/60 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0D47A1] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#2196F3]" />
              <span>শিক্ষার্থীদের মাসিক মূল্যায়ন ও অগ্রগতি রিপোর্ট</span>
            </h3>
            <span className="text-xs text-slate-500 font-bold">মোট রিপোর্ট: {reports.length}টি</span>
          </div>

          {loadingReports ? (
            <div className="py-12 text-center text-xs text-slate-500">
              <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
              <span>অগ্রগতি রিপোর্ট লোড হচ্ছে...</span>
            </div>
          ) : reports.length > 0 ? (
            <div className="overflow-x-auto border border-[#90CAF9]/40 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#E3F2FD] text-[#0D47A1] font-bold border-b border-[#90CAF9]/40">
                  <tr>
                    <th className="p-3">শিক্ষার্থী</th>
                    <th className="p-3">মাস ও বছর</th>
                    <th className="p-3">ক্লাস উপস্থিতি</th>
                    <th className="p-3">তাজবীদ ও সবক</th>
                    <th className="p-3">গ্রেড / পারফরম্যান্স</th>
                    <th className="p-3 text-right">সার্টিফিকেট / রিপোর্ট</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#90CAF9]/20">
                  {reports.map((rep, idx) => {
                    const repId = rep._id || rep.id || idx;
                    return (
                      <tr key={repId} className="hover:bg-[#F8FAFD]">
                        <td className="p-3">
                          <p className="font-bold text-[#0D47A1]">{rep.studentName || "শিক্ষার্থী"}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{rep.studentId || "0401+"}</p>
                        </td>
                        <td className="p-3 text-slate-600 font-medium">
                          {rep.month || "নভেম্বর २०२६"}
                        </td>
                        <td className="p-3 text-slate-600">
                          {rep.attendedClasses || "12"}/{rep.totalClasses || "12"} দিন
                        </td>
                        <td className="p-3">
                          <span className="text-emerald-700 font-bold">
                            {rep.tajweedScore || "৯৫%"}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full text-[10px] font-black">
                            {rep.grade || "A+ (চমৎকার)"}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <Link
                            href={`/verify-report/${repId}`}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2196F3] hover:underline"
                          >
                            <span>রিপোর্ট ভেরিফাই</span>
                            <ArrowUpRight className="w-3 h-3" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-500">
              কোনো মাসিক রিপোর্ট পাওয়া যায়নি। শিক্ষক কর্তৃক রিপোর্ট প্রস্তুত করার পর এখানে প্রদর্শিত হবে।
            </div>
          )}
        </div>
      )}

      {/* MODAL: Enrollment Details View */}
      {selectedEnrollment && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-[#90CAF9]/60 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-[#0D47A1] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#2196F3]" />
                <span>ভর্তি আবেদন পর্যালোচনা</span>
              </h3>
              <button
                onClick={() => setSelectedEnrollment(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-[#F8FAFD] p-2.5 rounded-xl border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold">শিক্ষার্থীর নাম</p>
                <p className="font-bold text-[#0D47A1]">{selectedEnrollment.userName}</p>
              </div>
              <div className="bg-[#F8FAFD] p-2.5 rounded-xl border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold">ইমেইল</p>
                <p className="font-bold text-[#0D47A1]">{selectedEnrollment.userEmail}</p>
              </div>
              <div className="bg-[#F8FAFD] p-2.5 rounded-xl border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold">ফোন ও দেশ</p>
                <p className="font-bold text-[#0D47A1]">
                  {selectedEnrollment.phone} ({selectedEnrollment.country || "বাংলাদেশ"})
                </p>
              </div>
              <div className="bg-[#F8FAFD] p-2.5 rounded-xl border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold">নির্বাচিত কোর্স</p>
                <p className="font-bold text-[#0D47A1]">{selectedEnrollment.courseTitle}</p>
              </div>
              <div className="bg-[#F8FAFD] p-2.5 rounded-xl border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold">পেমেন্ট মেথড ও ফি</p>
                <p className="font-bold text-emerald-700">
                  {selectedEnrollment.paymentMethod || "অনলাইন"} - {selectedEnrollment.fee || "$63/USD"}
                </p>
              </div>
              <div className="bg-[#F8FAFD] p-2.5 rounded-xl border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold">বরাদ্দকৃত আইডি</p>
                <p className="font-mono font-bold text-[#0D47A1]">
                  {selectedEnrollment.studentId || "এখনও বরাদ্দ হয়নি"}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setSelectedEnrollment(null)}
                className="btn-outline py-1.5 px-4 text-xs"
              >
                বন্ধ করুন
              </button>
              {selectedEnrollment.status === "pending" && (
                <button
                  onClick={() => {
                    handleApproveEnrollment(selectedEnrollment._id || selectedEnrollment.id);
                  }}
                  className="btn-primary py-1.5 px-4 text-xs"
                >
                  অনুমোদন করুন (আইডি বরাদ্দ)
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Reject Reason */}
      {rejectingItem && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl border border-red-200 space-y-3">
            <h3 className="font-bold text-sm text-red-600">ভর্তি আবেদন বাতিলের কারণ</h3>
            <textarea
              rows={3}
              value={rejectFeedback}
              onChange={(e) => setRejectFeedback(e.target.value)}
              className="w-full p-2.5 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:border-red-500"
              placeholder="শিক্ষার্থীকে বাতিলের কারণ জানান..."
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setRejectingItem(null)}
                className="btn-outline py-1.5 px-3 text-xs"
              >
                বাতিল
              </button>
              <button
                onClick={submitRejectEnrollment}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-1.5 px-4 rounded-xl text-xs transition"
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

export default function StudentsManagementPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-xs text-slate-500 font-bornomala">
          <RefreshCw className="w-6 h-6 text-[#2196F3] animate-spin mx-auto mb-2" />
          <span>শিক্ষার্থী ব্যবস্থাপনা লোড হচ্ছে...</span>
        </div>
      }
    >
      <StudentsManagementContent />
    </Suspense>
  );
}
