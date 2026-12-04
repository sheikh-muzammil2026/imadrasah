"use client";

import { useState } from "react";
import Link from "next/link";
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
import { buildApiUrl, buildClientAuthHeaders } from "@/lib/api-client";
import StudentDetailsModal from "./StudentDetailsModal";
import AdminBatchesManager from "./AdminBatchesManager";

const STUDENT_SECTION_META = {
  directory: {
    tab: "students",
    title: "সকল শিক্ষার্থী ডিরেক্টরি",
    subtitle: "নিবন্ধিত সকল শিক্ষার্থীর তালিকা, আইডি ও অ্যাকাউন্ট স্ট্যাটাস ব্যবস্থাপনা",
  },
  admissions: {
    tab: "admissions",
    title: "নতুন ভর্তি আবেদনসমূহ",
    subtitle: "শিক্ষার্থীদের কোর্স ভর্তি আবেদন পর্যালোচনা, অনুমোদন ও শিক্ষার্থী আইডি (0401+) প্রদান",
  },
  batches: {
    tab: "batches",
    title: "ব্যাচ ও শ্রেণি বণ্টন",
    subtitle: "কোর্সভিত্তিক অনুমোদিত শিক্ষার্থী ও ব্যাচ ব্যবস্থাপনা",
  },
  attendance: {
    tab: "attendance",
    title: "শিক্ষার্থীদের হাজিরা",
    subtitle: "ক্লাসভিত্তিক শিক্ষার্থীদের দৈনিক উপস্থিতির লগ ও পরিসংখ্যান",
  },
  reports: {
    tab: "reports",
    title: "ফলাফল ও মাসিক রিপোর্ট",
    subtitle: "শিক্ষার্থীদের মাসিক অগ্রগতি, তাজবীদ ও হিফজ মূল্যায়ন রিপোর্ট",
  },
};

export default function StudentsManagementView({
  section = "directory",
  initialStudents = [],
  initialEnrollments = [],
  initialAttendance = [],
  initialReports = [],
  initialTeachers = [],
  initialAssignments = [],
  initialCourses = [],
}) {
  const sectionMeta = STUDENT_SECTION_META[section] || STUDENT_SECTION_META.directory;
  const activeTab = sectionMeta.tab;

  // Tab 1: Students Directory State
  const [students, setStudents] = useState(initialStudents);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [studentSearch, setStudentSearch] = useState("");
  const [togglingStatusId, setTogglingStatusId] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Tab 2: Admissions / Enrollments State
  const [enrollments, setEnrollments] = useState(initialEnrollments);
  const [loadingEnrollments, setLoadingEnrollments] = useState(false);
  const [enrollmentSearch, setEnrollmentSearch] = useState("");
  const [enrollmentStatusFilter, setEnrollmentStatusFilter] = useState("all");
  const [selectedEnrollment, setSelectedEnrollment] = useState(null);
  const [rejectingItem, setRejectingItem] = useState(null);
  const [rejectFeedback, setRejectFeedback] = useState("");
  const [processingEnrollId, setProcessingEnrollId] = useState(null);

  // Tab 4: Attendance State
  const [attendanceRecords, setAttendanceRecords] = useState(initialAttendance);
  const [loadingAttendance, setLoadingAttendance] = useState(false);

  // Tab 5: Monthly Reports State
  const [reports, setReports] = useState(initialReports);
  const [loadingReports, setLoadingReports] = useState(false);

  // 1. Fetch Students (manual refresh / post-mutation)
  const fetchStudents = async () => {
    setLoadingStudents(true);
    try {
      const res = await fetch(buildApiUrl("/api/users/users?role=student"), {
        headers: buildClientAuthHeaders(),
      });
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
      const res = await fetch(buildApiUrl("/api/course-enrollments"), {
        headers: buildClientAuthHeaders(),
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
      const res = await fetch(buildApiUrl("/api/attendance"), {
        headers: buildClientAuthHeaders(),
      });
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
      const res = await fetch(buildApiUrl("/api/monthly-reports"), {
        headers: buildClientAuthHeaders(),
      });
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

  // Student Status Toggle Handler
  const handleToggleStudentStatus = async (studentId, currentStatus) => {
    const nextStatus = currentStatus === "active" ? "inactive" : "active";
    setTogglingStatusId(studentId);
    try {
      const res = await fetch(buildApiUrl(`/api/users/users/${studentId}/status`), {
        method: "PATCH",
        headers: buildClientAuthHeaders(),
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        if (nextStatus === "inactive") {
          toast.info("শিক্ষার্থী নিষ্ক্রিয় করা হয়েছে এবং সক্রিয় তালিকা থেকে সরানো হয়েছে। পুনরায় সক্রিয় করতে 'শিক্ষার্থী সক্রিয়/নিষ্ক্রিয়' পাতায় যান।");
          setStudents((prev) => prev.filter((s) => s._id !== studentId && s.id !== studentId));
        } else {
          toast.success("শিক্ষার্থীর অ্যাকাউন্ট সফলভাবে সক্রিয় করা হয়েছে।");
          setStudents((prev) =>
            prev.map((s) => (s._id === studentId || s.id === studentId ? { ...s, status: nextStatus } : s))
          );
        }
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
      const res = await fetch(buildApiUrl(`/api/course-enrollments/${enrollId}`), {
        method: "PATCH",
        headers: buildClientAuthHeaders(),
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
        fetchStudents();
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
      const res = await fetch(buildApiUrl(`/api/course-enrollments/${enrollId}`), {
        method: "PATCH",
        headers: buildClientAuthHeaders(),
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
      const res = await fetch(buildApiUrl(`/api/course-enrollments/${enrollId}`), {
        method: "DELETE",
        headers: buildClientAuthHeaders(),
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

  // Filtered Active Students Only (inactive students are managed solely on /students-management/status)
  const filteredStudents = students.filter((s) => {
    const isActive = (s.status || "active") === "active";
    if (!isActive) return false;
    return (
      (s.name || "").toLowerCase().includes(studentSearch.toLowerCase()) ||
      (s.email || "").toLowerCase().includes(studentSearch.toLowerCase()) ||
      (s.phone || "").toLowerCase().includes(studentSearch.toLowerCase()) ||
      (s.studentId || "").toLowerCase().includes(studentSearch.toLowerCase()) ||
      (s.country || "").toLowerCase().includes(studentSearch.toLowerCase())
    );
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
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-400 mb-1">
            <Link href="/dashboard/admin/overview" className="text-[#2196F3] hover:underline">
              অ্যাডমিন ড্যাশবোর্ড
            </Link>
            <span>/</span>
            <Link href="/dashboard/admin/students-management/directory" className="text-[#2196F3] hover:underline">
              শিক্ষার্থী ব্যবস্থাপনা
            </Link>
            <span>/</span>
            <span className="text-[#0D47A1]">{sectionMeta.title}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0D47A1] flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-[#2196F3] shrink-0" />
            <span>{sectionMeta.title}</span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            {sectionMeta.subtitle}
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

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                <UserCheck className="w-3.5 h-3.5" />
                <span>শুধুমাত্র সক্রিয় শিক্ষার্থী ({filteredStudents.length})</span>
              </span>
              <Link
                href="/dashboard/admin/students-management/status"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E3F2FD] hover:bg-[#0D47A1] text-[#0D47A1] hover:text-white text-xs font-bold transition"
              >
                <UserX className="w-3.5 h-3.5" />
                <span>সক্রিয় / নিষ্ক্রিয় ব্যবস্থাপনা</span>
              </Link>
            </div>
          </div>

          {loadingStudents ? (
            <div className="py-12 text-center text-xs text-slate-500">
              <RefreshCw className="w-5 h-5 text-[#2196F3] animate-spin mx-auto mb-2" />
              <span>শিক্ষার্থী তালিকা লোড হচ্ছে...</span>
            </div>
          ) : filteredStudents.length > 0 ? (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto border border-[#90CAF9]/40 rounded-xl">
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
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${isActive
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-red-100 text-red-800"
                                }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-emerald-500" : "bg-red-500"
                                  }`}
                              />
                              <span>{isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}</span>
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedStudent(st)}
                                className="p-1.5 text-[#0D47A1] hover:bg-[#E3F2FD] rounded-lg transition cursor-pointer"
                                title="পূর্ণাঙ্গ প্রোফাইল দেখুন"
                                aria-label="পূর্ণাঙ্গ প্রোফাইল দেখুন"
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleToggleStudentStatus(stId, st.status || "active")}
                                disabled={togglingStatusId === stId}
                                className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${isActive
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

              {/* Mobile Cards View */}
              <div className="grid grid-cols-1 gap-3 md:hidden">
                {filteredStudents.map((st) => {
                  const stId = st._id || st.id;
                  const isActive = (st.status || "active") === "active";
                  return (
                    <div
                      key={stId}
                      className="rounded-xl border border-[#90CAF9]/50 bg-[#F8FBFF]/60 p-3.5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {st.image ? (
                            <img
                              src={st.image}
                              alt={st.name}
                              className="w-10 h-10 rounded-full object-cover border border-[#90CAF9] shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-[#E3F2FD] text-[#0D47A1] font-bold flex items-center justify-center border border-[#90CAF9] shrink-0">
                              {st.name ? st.name.charAt(0).toUpperCase() : "S"}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-[#0D47A1] truncate">{st.name}</p>
                            <p className="text-[11px] text-slate-500 truncate">{st.email}</p>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${isActive
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-red-100 text-red-800"
                            }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-emerald-500" : "bg-red-500"}`} />
                          <span>{isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}</span>
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 bg-white rounded-lg p-2.5 border border-[#90CAF9]/30">
                        <div>
                          <span className="text-slate-400 block text-[10px]">শিক্ষার্থী আইডি</span>
                          <span className="font-mono font-bold text-[#0D47A1]">{st.studentId || "0400+"}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">যোগাযোগ</span>
                          <span className="font-semibold">{st.phone || "তথ্য নেই"}</span>
                        </div>
                        <div className="col-span-2">
                          <span className="text-slate-400 block text-[10px]">দেশ</span>
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <Globe2 className="w-3 h-3 text-[#2196F3]" />
                            <span>{st.country || "বাংলাদেশ"}</span>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setSelectedStudent(st)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E3F2FD] text-[#0D47A1] hover:bg-[#2196F3] hover:text-white text-xs font-bold transition cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>বিস্তারিত</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStudentStatus(stId, st.status || "active")}
                          disabled={togglingStatusId === stId}
                          className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer border ${isActive
                              ? "text-amber-600 border-amber-200 hover:bg-amber-50"
                              : "text-emerald-600 border-emerald-200 hover:bg-emerald-50"
                            }`}
                          title={isActive ? "নিষ্ক্রিয় করুন" : "সক্রিয় করুন"}
                        >
                          {isActive ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                        </button>
                        <Link
                          href="/dashboard/messages"
                          className="p-1.5 text-[#0D47A1] border border-[#90CAF9]/50 hover:bg-[#E3F2FD] rounded-lg transition"
                          title="সরাসরি বার্তা পাঠান"
                        >
                          <MessageSquare className="w-4 h-4 text-[#2196F3]" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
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
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer whitespace-nowrap ${enrollmentStatusFilter === st.id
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
            <>
              {/* Desktop Admissions Table */}
              <div className="hidden md:block overflow-x-auto border border-[#90CAF9]/40 rounded-xl">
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
                                type="button"
                                onClick={() => setSelectedEnrollment(item)}
                                className="p-1.5 text-[#0D47A1] hover:bg-[#E3F2FD] rounded-lg transition cursor-pointer"
                                title="সম্পূর্ণ আবেদন দেখুন"
                                aria-label="সম্পূর্ণ আবেদন দেখুন"
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              {isPending && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleApproveEnrollment(eId)}
                                    disabled={processingEnrollId === eId}
                                    className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition cursor-pointer"
                                    title="অনুমোদন করুন (আইডি বরাদ্দ)"
                                  >
                                    <Check className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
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
                                type="button"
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

              {/* Mobile Admissions Cards View */}
              <div className="grid grid-cols-1 gap-3 md:hidden">
                {filteredEnrollments.map((item) => {
                  const eId = item._id || item.id;
                  const isPending = item.status === "pending" || !item.status;
                  const isApproved = item.status === "approved";
                  const isRejected = item.status === "rejected";

                  return (
                    <div
                      key={eId}
                      className="rounded-xl border border-[#90CAF9]/50 bg-[#F8FBFF]/60 p-3.5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-[#0D47A1] truncate">
                            {item.userName || "নাম প্রকাশহীন"}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">{item.userEmail}</p>
                        </div>
                        {isPending && (
                          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                            <Clock className="w-3 h-3" />
                            <span>অপেক্ষমাণ</span>
                          </span>
                        )}
                        {isApproved && (
                          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            <CheckCircle className="w-3 h-3" />
                            <span>অনুমোদিত</span>
                          </span>
                        )}
                        {isRejected && (
                          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800">
                            <XCircle className="w-3 h-3" />
                            <span>বাতিলকৃত</span>
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 bg-white rounded-lg p-2.5 border border-[#90CAF9]/30">
                        <div className="col-span-2">
                          <span className="text-slate-400 block text-[10px]">কোর্স</span>
                          <span className="font-bold text-[#072B66]">
                            {item.courseTitle || item.courseSlug}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">ফোন</span>
                          <span className="font-semibold">{item.phone || "তথ্য নেই"}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">দেশ</span>
                          <span className="font-semibold">{item.country || "বাংলাদেশ"}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setSelectedEnrollment(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E3F2FD] text-[#0D47A1] hover:bg-[#2196F3] hover:text-white text-xs font-bold transition cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>বিস্তারিত</span>
                        </button>
                        {isPending && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleApproveEnrollment(eId)}
                              disabled={processingEnrollId === eId}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>অনুমোদন</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openRejectModal(item)}
                              disabled={processingEnrollId === eId}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>বাতিল</span>
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteEnrollment(eId)}
                          disabled={processingEnrollId === eId}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg border border-slate-200 transition cursor-pointer"
                          title="মুছে ফেলুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-xs text-slate-500">
              কোনো ভর্তি আবেদন পাওয়া যায়নি।
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 3: ব্যাচ ও শ্রেণি বণ্টন (Batches & 1-to-1 Pairings) ================= */}
      {activeTab === "batches" && (
        <AdminBatchesManager
          initialTeachers={initialTeachers}
          initialStudents={initialStudents}
          initialAssignments={initialAssignments}
          initialCourses={initialCourses}
        />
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
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${att.status === "present" || !att.status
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

      {/* MODAL: Full Student Profile / Academic Record (Directory) */}
      <StudentDetailsModal
        mode="student"
        student={selectedStudent}
        fallbackEnrollments={
          selectedStudent
            ? enrollments.filter((e) => {
                const stId = String(selectedStudent._id || selectedStudent.id || "");
                const stEmail = String(selectedStudent.email || "").toLowerCase().trim();
                return (
                  (e.userId && String(e.userId) === stId) ||
                  (stEmail && String(e.userEmail || "").toLowerCase().trim() === stEmail)
                );
              })
            : []
        }
        isOpen={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
      />

      {/* MODAL: Full Admission Application Details (Admissions) */}
      <StudentDetailsModal
        mode="admission"
        enrollment={selectedEnrollment}
        isOpen={Boolean(selectedEnrollment)}
        onClose={() => setSelectedEnrollment(null)}
        onApprove={handleApproveEnrollment}
        onReject={(item) => openRejectModal(item)}
        processingId={processingEnrollId}
      />

      {/* MODAL: Reject Reason */}
      {rejectingItem && (
        <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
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
